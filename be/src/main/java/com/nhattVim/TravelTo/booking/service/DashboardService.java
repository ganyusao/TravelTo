package com.nhattVim.TravelTo.booking.service;

import com.nhattVim.TravelTo.booking.dto.BookingResponse;
import com.nhattVim.TravelTo.booking.dto.DashboardStatsDto;
import com.nhattVim.TravelTo.booking.dto.MonthlyRevenueDto;
import com.nhattVim.TravelTo.booking.entity.Booking;
import com.nhattVim.TravelTo.booking.entity.BookingStatus;
import com.nhattVim.TravelTo.booking.repository.BookingRepository;
import com.nhattVim.TravelTo.tour.repository.TourRepository;
import com.nhattVim.TravelTo.user.repository.UserRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final TourRepository tourRepository;
    private final BookingService bookingService;

    @Transactional(readOnly = true)
    public DashboardStatsDto getDashboardStats(int months) {
        int safeMonths = (months == 12) ? 12 : 6;
        ZoneId vnZone = ZoneId.of("Asia/Ho_Chi_Minh");

        Instant startInstant = ZonedDateTime.now(vnZone)
                .minus(safeMonths - 1, ChronoUnit.MONTHS)
                .withDayOfMonth(1)
                .truncatedTo(ChronoUnit.DAYS)
                .toInstant();

        List<Booking> recentRevenueBookings = bookingRepository.findBookingsForRevenue(startInstant);

        Map<String, MonthlyRevenueDto> monthlyMap = new TreeMap<>();
        for (int i = safeMonths - 1; i >= 0; i--) {
            ZonedDateTime month = ZonedDateTime.now(vnZone).minus(i, ChronoUnit.MONTHS);
            String monthStr = String.format("%04d-%02d", month.getYear(), month.getMonthValue());
            monthlyMap.put(monthStr, new MonthlyRevenueDto(monthStr, BigDecimal.ZERO, 0L));
        }

        for (Booking b : recentRevenueBookings) {
            ZonedDateTime zdt = b.getCreatedAt().atZone(vnZone);
            String monthStr = String.format("%04d-%02d", zdt.getYear(), zdt.getMonthValue());
            if (monthlyMap.containsKey(monthStr)) {
                MonthlyRevenueDto dto = monthlyMap.get(monthStr);
                dto.setRevenue(dto.getRevenue().add(b.getTotalPrice()));
                dto.setBookingCount(dto.getBookingCount() + 1);
            }
        }

        List<Booking> allBookings = bookingRepository.findAll();
        Map<Long, DashboardStatsDto.TopTourDto> tourAgg = new HashMap<>();
        for (Booking b : allBookings) {
            if (b.getStatus() == BookingStatus.CONFIRMED || b.getStatus() == BookingStatus.COMPLETED) {
                Long tid = b.getTour().getId();
                DashboardStatsDto.TopTourDto entry = tourAgg.computeIfAbsent(
                        tid,
                        k -> new DashboardStatsDto.TopTourDto(
                                tid, b.getTour().getTitle(), b.getTour().getProvinceName(), 0L, BigDecimal.ZERO));
                entry.setBookingCount(entry.getBookingCount() + 1);
                entry.setRevenue(entry.getRevenue().add(b.getTotalPrice()));
            }
        }

        List<DashboardStatsDto.TopTourDto> topTours = tourAgg.values().stream()
                .sorted(Comparator.comparing(DashboardStatsDto.TopTourDto::getRevenue).reversed())
                .limit(5)
                .toList();

        List<BookingResponse> recentBookings = allBookings.stream()
                .sorted(Comparator.comparing(Booking::getCreatedAt).reversed())
                .limit(6)
                .map(bookingService::toResponse)
                .toList();

        BigDecimal totalRevenue = bookingRepository.getTotalRevenue();

        return DashboardStatsDto.builder()
                .totalRevenue(totalRevenue != null ? totalRevenue : BigDecimal.ZERO)
                .totalBookings(bookingRepository.count())
                .pendingBookings(bookingRepository.countByStatus(BookingStatus.PENDING))
                .confirmedBookings(bookingRepository.countByStatus(BookingStatus.CONFIRMED))
                .completedBookings(bookingRepository.countByStatus(BookingStatus.COMPLETED))
                .cancelledBookings(bookingRepository.countByStatus(BookingStatus.CANCELLED))
                .totalUsers(userRepository.count())
                .totalTours(tourRepository.count())
                .monthlyRevenue(new ArrayList<>(monthlyMap.values()))
                .topTours(topTours)
                .recentBookings(recentBookings)
                .build();
    }
}
