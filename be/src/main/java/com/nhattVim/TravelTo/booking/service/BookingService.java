package com.nhattVim.TravelTo.booking.service;

import com.nhattVim.TravelTo.booking.dto.BookingCreateRequest;
import com.nhattVim.TravelTo.booking.dto.BookingResponse;
import com.nhattVim.TravelTo.booking.entity.Booking;
import com.nhattVim.TravelTo.booking.entity.BookingStatus;
import com.nhattVim.TravelTo.booking.repository.BookingRepository;
import com.nhattVim.TravelTo.common.exception.BadRequestException;
import com.nhattVim.TravelTo.common.exception.NotFoundException;
import com.nhattVim.TravelTo.common.service.EmailService;
import com.nhattVim.TravelTo.notification.service.NotificationService;
import com.nhattVim.TravelTo.tour.entity.Tour;
import com.nhattVim.TravelTo.tour.entity.TourDeparture;
import com.nhattVim.TravelTo.tour.entity.TourStatus;
import com.nhattVim.TravelTo.tour.repository.TourDepartureRepository;
import com.nhattVim.TravelTo.tour.repository.TourRepository;
import com.nhattVim.TravelTo.user.entity.User;
import com.nhattVim.TravelTo.user.entity.UserRole;
import com.nhattVim.TravelTo.user.repository.UserRepository;
import com.nhattVim.TravelTo.voucher.service.VoucherService;
import jakarta.transaction.Transactional;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
public class BookingService {

  private static final Logger log = LoggerFactory.getLogger(BookingService.class);

  private final BookingRepository bookingRepository;
  private final TourRepository tourRepository;
  private final TourDepartureRepository tourDepartureRepository;
  private final UserRepository userRepository;
  private final EmailService emailService;
  private final VoucherService voucherService;
  private final NotificationService notificationService;

  public BookingService(
      BookingRepository bookingRepository,
      TourRepository tourRepository,
      TourDepartureRepository tourDepartureRepository,
      UserRepository userRepository,
      EmailService emailService,
      VoucherService voucherService,
      NotificationService notificationService) {
    this.bookingRepository = bookingRepository;
    this.tourRepository = tourRepository;
    this.tourDepartureRepository = tourDepartureRepository;
    this.userRepository = userRepository;
    this.emailService = emailService;
    this.voucherService = voucherService;
    this.notificationService = notificationService;
  }

  @Transactional
  public BookingResponse createBooking(String userEmail, BookingCreateRequest request) {
    User user = userRepository.findByEmailIgnoreCase(userEmail)
        .orElseThrow(() -> new NotFoundException("Không tìm thấy người dùng"));

    Tour tour = tourRepository.findById(request.tourId())
        .filter(item -> item.getStatus() == TourStatus.PUBLISHED)
        .orElseThrow(() -> new NotFoundException("Tour không tồn tại hoặc chưa được mở bán"));

    TourDeparture departure = tourDepartureRepository.findByIdAndTour_Id(request.departureId(), tour.getId())
        .orElseThrow(() -> new NotFoundException("Không tìm thấy đợt khởi hành phù hợp"));

    int adultGuests = request.adultGuests() != null ? request.adultGuests() : 1;
    int childGuests = request.childGuests() != null ? request.childGuests() : 0;
    int toddlerGuests = request.toddlerGuests() != null ? request.toddlerGuests() : 0;
    int infantGuests = request.infantGuests() != null ? request.infantGuests() : 0;

    int totalSlotsRequired = adultGuests + childGuests + toddlerGuests;

    if (totalSlotsRequired <= 0) {
      throw new BadRequestException("Phải có ít nhất 1 hành khách (người lớn, trẻ em hoặc trẻ nhỏ)");
    }

    if (departure.getDepartureDate().isBefore(LocalDate.now())) {
      throw new BadRequestException("Đợt khởi hành đã qua, vui lòng chọn ngày khác");
    }

    if (departure.getSlotsAvailable() < totalSlotsRequired) {
      throw new BadRequestException("Số chỗ trống không đủ");
    }

    departure.setSlotsAvailable(departure.getSlotsAvailable() - totalSlotsRequired);
    tour.setSlotsAvailable(Math.max(0, tour.getSlotsAvailable() - totalSlotsRequired));

    BigDecimal basePrice = departure.getPrice();
    BigDecimal adultPrice = basePrice.multiply(BigDecimal.valueOf(adultGuests));
    BigDecimal childPrice = basePrice.multiply(BigDecimal.valueOf(childGuests)).multiply(BigDecimal.valueOf(0.75));
    BigDecimal toddlerPrice = basePrice.multiply(BigDecimal.valueOf(toddlerGuests)).multiply(BigDecimal.valueOf(0.5));
    BigDecimal subtotal = adultPrice.add(childPrice).add(toddlerPrice);

    BigDecimal discountAmount = BigDecimal.ZERO;
    String normalizedVoucher = null;
    if (request.voucherCode() != null && !request.voucherCode().isBlank()) {
      normalizedVoucher = request.voucherCode().trim().toUpperCase(Locale.ROOT);
      discountAmount = voucherService.consumeVoucher(normalizedVoucher, subtotal);
    }

    BigDecimal finalPrice = subtotal.subtract(discountAmount).max(BigDecimal.ZERO);
    String paymentMethod = normalizePaymentMethod(request.paymentMethod());

    Booking booking = Booking.builder()
        .user(user)
        .tour(tour)
        .departure(departure)
        .travelDate(departure.getDepartureDate())
        .guests(totalSlotsRequired)
        .adultGuests(adultGuests)
        .childGuests(childGuests)
        .toddlerGuests(toddlerGuests)
        .infantGuests(infantGuests)
        .totalPrice(finalPrice)
        .discountAmount(discountAmount)
        .voucherCode(normalizedVoucher)
        .paymentMethod(paymentMethod)
        .contactName(request.contactName().trim())
        .contactPhone(request.contactPhone().trim())
        .contactNotes(request.contactNotes() != null ? request.contactNotes().trim() : null)
        .status(BookingStatus.PENDING)
        .build();

    bookingRepository.save(booking);

    notificationService.notifyUser(
        user,
        null,
        String.format("Đơn đặt tour #%d (%s) đã được tạo thành công.", booking.getId(), tour.getTitle()),
        "/bookings");

    return toResponse(booking);
  }

  private String normalizePaymentMethod(String method) {
    if (method == null || method.isBlank()) return "VNPAY";
    String upper = method.trim().toUpperCase(Locale.ROOT);
    if (upper.equals("BANK_TRANSFER") || upper.equals("CASH_AT_OFFICE") || upper.equals("VNPAY")) {
      return upper;
    }
    return "VNPAY";
  }

  @Transactional
  public List<BookingResponse> getMyBookings(String userEmail) {
    return bookingRepository.findByUser_EmailIgnoreCaseOrderByCreatedAtDesc(userEmail).stream()
        .map(this::toResponse)
        .toList();
  }

  @Transactional
  public BookingResponse getBookingDetail(Long bookingId, String userEmail) {
    Booking booking = bookingRepository.findById(bookingId)
        .orElseThrow(() -> new NotFoundException("Không tìm thấy booking"));
    User requester = userRepository.findByEmailIgnoreCase(userEmail)
        .orElseThrow(() -> new NotFoundException("Không tìm thấy người dùng"));
    boolean isOwner = booking.getUser().getId().equals(requester.getId());
    if (!isOwner && requester.getRole() != UserRole.ADMIN) {
      throw new BadRequestException("Bạn không có quyền xem đơn đặt chỗ này");
    }
    return toResponse(booking);
  }

  @Transactional
  public BookingResponse cancelMyBooking(Long bookingId, String userEmail, String reason) {
    Booking booking = bookingRepository.findById(bookingId)
        .orElseThrow(() -> new NotFoundException("Không tìm thấy booking"));

    if (!booking.getUser().getEmail().equalsIgnoreCase(userEmail)) {
      throw new BadRequestException("Bạn không có quyền hủy đơn đặt chỗ này");
    }

    if (booking.getStatus() == BookingStatus.CANCELLED) {
      throw new BadRequestException("Đơn đặt chỗ này đã được hủy trước đó");
    }

    if (booking.getStatus() == BookingStatus.COMPLETED) {
      throw new BadRequestException("Không thể hủy đơn đã hoàn thành");
    }

    if (booking.getStatus() == BookingStatus.CONFIRMED
        && booking.getTravelDate().isBefore(LocalDate.now().plusDays(2))) {
      throw new BadRequestException("Không thể tự hủy đơn đã xác nhận trong vòng 48 giờ trước ngày khởi hành. Vui lòng liên hệ hotline 1900 6868.");
    }

    restoreSeats(booking);
    booking.setStatus(BookingStatus.CANCELLED);
    booking.setCancelReason(reason != null && !reason.isBlank() ? reason.trim() : "Khách hàng chủ động hủy đơn");
    bookingRepository.save(booking);

    notificationService.notifyUser(
        booking.getUser(),
        null,
        String.format("Đơn đặt tour #%d (%s) đã được hủy và hoàn trả chỗ trống.", booking.getId(), booking.getTour().getTitle()),
        "/bookings?tab=CANCELLED");

    return toResponse(booking);
  }

  @Transactional
  public List<BookingResponse> getAllBookings(String statusFilter, String q) {
    String keyword = q != null ? q.trim().toLowerCase(Locale.ROOT) : "";
    BookingStatus targetStatus = null;
    if (statusFilter != null && !statusFilter.isBlank() && !statusFilter.equalsIgnoreCase("ALL")) {
      try {
        targetStatus = BookingStatus.valueOf(statusFilter.trim().toUpperCase(Locale.ROOT));
      } catch (IllegalArgumentException ignored) {
      }
    }
    final BookingStatus finalStatus = targetStatus;

    return bookingRepository.findAll().stream()
        .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
        .filter(b -> finalStatus == null || b.getStatus() == finalStatus)
        .filter(b -> {
          if (keyword.isEmpty()) return true;
          String haystack = (b.getId() + " " + b.getTour().getTitle() + " "
              + b.getUser().getFullName() + " " + b.getUser().getEmail() + " "
              + (b.getContactName() != null ? b.getContactName() : "") + " "
              + (b.getContactPhone() != null ? b.getContactPhone() : "")).toLowerCase(Locale.ROOT);
          return haystack.contains(keyword);
        })
        .map(this::toResponse)
        .toList();
  }

  @Transactional
  public BookingResponse updateStatus(Long bookingId, BookingStatus newStatus) {
    Booking booking = bookingRepository.findById(bookingId)
        .orElseThrow(() -> new NotFoundException("Không tìm thấy booking"));

    BookingStatus currentStatus = booking.getStatus();
    if (currentStatus == newStatus) {
      return toResponse(booking);
    }

    if (currentStatus != BookingStatus.CANCELLED && newStatus == BookingStatus.CANCELLED) {
      restoreSeats(booking);
    }

    if (currentStatus == BookingStatus.CANCELLED && newStatus != BookingStatus.CANCELLED) {
      reserveSeats(booking);
    }

    booking.setStatus(newStatus);
    bookingRepository.save(booking);

    String statusVi = switch (newStatus) {
      case CONFIRMED -> "đã được xác nhận";
      case COMPLETED -> "đã hoàn thành — mời bạn đánh giá chuyến đi";
      case CANCELLED -> "đã bị hủy";
      case PENDING -> "đã chuyển về chờ xác nhận";
    };

    notificationService.notifyUser(
        booking.getUser(),
        null,
        String.format("Đơn đặt chỗ #%d (%s) %s.", booking.getId(), booking.getTour().getTitle(), statusVi),
        newStatus == BookingStatus.COMPLETED ? "/tours/" + booking.getTour().getId() : "/bookings");

    if (newStatus == BookingStatus.CONFIRMED && currentStatus != BookingStatus.CONFIRMED) {
      try {
        sendBookingConfirmationEmail(booking);
      } catch (Exception e) {
        log.error("Failed to send booking confirmation email for booking ID: {}", booking.getId(), e);
      }
    }

    return toResponse(booking);
  }

  private void sendBookingConfirmationEmail(Booking booking) {
    String to = booking.getUser().getEmail();
    String subject = "Xác nhận đặt tour thành công - TravelTo #" + booking.getId();

    String formattedDate = booking.getTravelDate().format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
    String formattedPrice = String.format("%,d VNĐ", booking.getTotalPrice().longValue());

    List<String> guestDetails = new ArrayList<>();
    if (booking.getAdultGuests() > 0) guestDetails.add(booking.getAdultGuests() + " người lớn");
    if (booking.getChildGuests() > 0) guestDetails.add(booking.getChildGuests() + " trẻ em");
    if (booking.getToddlerGuests() > 0) guestDetails.add(booking.getToddlerGuests() + " trẻ nhỏ");
    if (booking.getInfantGuests() > 0) guestDetails.add(booking.getInfantGuests() + " em bé");
    String guestDetailsStr = String.join(", ", guestDetails);

    String body = String.format("""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #d6e6df; border-radius: 12px; color: #0b2820;">
          <h2 style="color: #0d7a5f; margin-top: 0;">Xác nhận đặt tour thành công - TravelTo #%d</h2>
          <p>Xin chào <strong>%s</strong>,</p>
          <p>Đơn đặt chỗ cho tour <strong>%s</strong> khởi hành ngày <strong>%s</strong> (%d khách: %s) đã được xác nhận.</p>
          <p>Tổng thanh toán: <strong style="color: #c9511f;">%s</strong></p>
          <p>Chúc quý khách có một chuyến đi đáng nhớ cùng TravelTo!</p>
        </div>
        """,
        booking.getId(),
        booking.getContactName() != null ? booking.getContactName() : booking.getUser().getFullName(),
        booking.getTour().getTitle(),
        formattedDate,
        booking.getGuests(),
        guestDetailsStr,
        formattedPrice);

    emailService.sendHtmlEmail(to, subject, body);
  }

  private void restoreSeats(Booking booking) {
    TourDeparture departure = booking.getDeparture();
    if (departure != null) {
      departure.setSlotsAvailable(departure.getSlotsAvailable() + booking.getGuests());
    }
    Tour tour = booking.getTour();
    tour.setSlotsAvailable(tour.getSlotsAvailable() + booking.getGuests());
  }

  private void reserveSeats(Booking booking) {
    TourDeparture departure = booking.getDeparture();
    if (departure != null) {
      if (departure.getSlotsAvailable() < booking.getGuests()) {
        throw new BadRequestException("Không đủ chỗ trống để khôi phục booking");
      }
      departure.setSlotsAvailable(departure.getSlotsAvailable() - booking.getGuests());
    }
    Tour tour = booking.getTour();
    tour.setSlotsAvailable(Math.max(0, tour.getSlotsAvailable() - booking.getGuests()));
  }

  public BookingResponse toResponse(Booking booking) {
    return new BookingResponse(
        booking.getId(),
        booking.getTour().getId(),
        booking.getDeparture() != null ? booking.getDeparture().getId() : null,
        booking.getTour().getTitle(),
        booking.getTour().getProvinceName(),
        booking.getTour().getDepartureLocation(),
        booking.getTour().getDestinationLocation(),
        booking.getTour().getDays(),
        booking.getTour().getNights(),
        booking.getTravelDate(),
        booking.getGuests(),
        booking.getAdultGuests(),
        booking.getChildGuests(),
        booking.getToddlerGuests(),
        booking.getInfantGuests(),
        booking.getTotalPrice(),
        booking.getDiscountAmount() != null ? booking.getDiscountAmount() : BigDecimal.ZERO,
        booking.getVoucherCode(),
        booking.getPaymentMethod() != null ? booking.getPaymentMethod() : "VNPAY",
        booking.getCancelReason(),
        booking.getStatus().name(),
        booking.getCreatedAt(),
        booking.getUser().getEmail(),
        booking.getUser().getFullName(),
        booking.getContactName(),
        booking.getContactPhone(),
        booking.getContactNotes());
  }

  @Scheduled(fixedDelay = 300000)
  @Transactional
  public void cancelExpiredPendingBookings() {
    Instant expiryTime = Instant.now().minus(Duration.ofMinutes(15));
    List<Booking> expiredBookings = bookingRepository.findByStatusAndCreatedAtBefore(BookingStatus.PENDING, expiryTime)
        .stream()
        .filter(b -> b.getPaymentMethod() == null || "VNPAY".equalsIgnoreCase(b.getPaymentMethod()))
        .toList();

    if (!expiredBookings.isEmpty()) {
      log.info("Found {} expired PENDING VNPay bookings. Cancelling and restoring slots...", expiredBookings.size());
      for (Booking booking : expiredBookings) {
        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancelReason("Hết hạn thanh toán VNPay sau 15 phút");
        restoreSeats(booking);
      }
      bookingRepository.saveAll(expiredBookings);
    }
  }
}
