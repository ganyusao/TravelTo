package com.nhattVim.TravelTo.user.service;

import com.nhattVim.TravelTo.booking.entity.Booking;
import com.nhattVim.TravelTo.booking.entity.BookingStatus;
import com.nhattVim.TravelTo.booking.repository.BookingRepository;
import com.nhattVim.TravelTo.notification.repository.NotificationRepository;
import com.nhattVim.TravelTo.tour.dto.PagedResponse;
import com.nhattVim.TravelTo.tour.entity.TourDeparture;
import com.nhattVim.TravelTo.tour.repository.ReviewRepository;
import com.nhattVim.TravelTo.user.dto.PasswordUpdateRequest;
import com.nhattVim.TravelTo.user.dto.UserDto;
import com.nhattVim.TravelTo.user.dto.UserProfileDto;
import com.nhattVim.TravelTo.user.dto.UserProfileUpdateRequest;
import com.nhattVim.TravelTo.user.dto.UserStatusUpdateRequest;
import com.nhattVim.TravelTo.user.entity.User;
import com.nhattVim.TravelTo.user.entity.UserRole;
import com.nhattVim.TravelTo.user.repository.UserRepository;
import com.nhattVim.TravelTo.user.repository.WishlistRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserService {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final WishlistRepository wishlistRepository;
  private final BookingRepository bookingRepository;
  private final ReviewRepository reviewRepository;
  private final NotificationRepository notificationRepository;

  public UserService(
      UserRepository userRepository,
      PasswordEncoder passwordEncoder,
      WishlistRepository wishlistRepository,
      BookingRepository bookingRepository,
      ReviewRepository reviewRepository,
      NotificationRepository notificationRepository) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.wishlistRepository = wishlistRepository;
    this.bookingRepository = bookingRepository;
    this.reviewRepository = reviewRepository;
    this.notificationRepository = notificationRepository;
  }

  public UserProfileDto getProfile(String email) {
    User user = userRepository.findByEmailIgnoreCase(email)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    return new UserProfileDto(user.getId(), user.getEmail(), user.getFullName(), user.getPhone(),
        user.getAddress(), user.getAvatarUrl(), user.getGender(), user.getDateOfBirth(), user.getIdentityCard(),
        user.getProvider(), user.getRole());
  }

  public UserProfileDto updateProfile(String email, UserProfileUpdateRequest request) {
    User user = userRepository.findByEmailIgnoreCase(email)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

    user.setFullName(request.fullName());
    if (request.phone() != null) user.setPhone(request.phone());
    if (request.address() != null) user.setAddress(request.address());
    if (request.avatarUrl() != null) user.setAvatarUrl(request.avatarUrl());
    if (request.gender() != null) user.setGender(request.gender());
    if (request.dateOfBirth() != null) user.setDateOfBirth(request.dateOfBirth());
    if (request.identityCard() != null) user.setIdentityCard(request.identityCard());

    userRepository.save(user);

    return new UserProfileDto(user.getId(), user.getEmail(), user.getFullName(), user.getPhone(),
        user.getAddress(), user.getAvatarUrl(), user.getGender(), user.getDateOfBirth(), user.getIdentityCard(),
        user.getProvider(), user.getRole());
  }

  @Transactional
  public void changePassword(String email, PasswordUpdateRequest request) {
    User user = userRepository.findByEmailIgnoreCase(email)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

    if (user.getPasswordHash() == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tài khoản chưa thiết lập mật khẩu");
    }

    if (!passwordEncoder.matches(request.oldPassword(), user.getPasswordHash())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu hiện tại không chính xác");
    }

    user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
    userRepository.save(user);
  }

  @Transactional
  public void updatePasswordByEmail(String email, String newPassword) {
    User user = userRepository.findByEmailIgnoreCase(email)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    user.setPasswordHash(passwordEncoder.encode(newPassword));
    userRepository.save(user);
  }

  @Transactional
  public void deleteAccount(String email) {
    User user = userRepository.findByEmailIgnoreCase(email)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

    // Restore seats for active upcoming bookings before deleting
    List<Booking> userBookings = bookingRepository.findByUser_EmailIgnoreCaseOrderByCreatedAtDesc(user.getEmail());
    for (Booking b : userBookings) {
      if ((b.getStatus() == BookingStatus.PENDING || b.getStatus() == BookingStatus.CONFIRMED)
          && !b.getTravelDate().isBefore(LocalDate.now())) {
        TourDeparture dep = b.getDeparture();
        if (dep != null) {
          dep.setSlotsAvailable(dep.getSlotsAvailable() + b.getGuests());
        }
        b.getTour().setSlotsAvailable(b.getTour().getSlotsAvailable() + b.getGuests());
      }
    }

    notificationRepository.deleteByRecipientId(user.getId());
    notificationRepository.deleteBySenderId(user.getId());
    reviewRepository.deleteByUserId(user.getId());
    wishlistRepository.deleteByUserId(user.getId());
    bookingRepository.deleteByUserId(user.getId());
    userRepository.delete(user);
  }

  @Transactional(readOnly = true)
  public PagedResponse<UserDto> getAllUsers(String q, UserRole role, int page, int size) {
    var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
    Page<User> users = userRepository.searchUsers(q != null ? q.trim() : null, role, pageable);
    return new PagedResponse<>(
        users.getContent().stream().map(this::toUserDto).toList(),
        users.getTotalElements(),
        users.getTotalPages(),
        users.getNumber(),
        users.getSize());
  }

  @Transactional
  public UserDto updateUserRole(Long id, UserStatusUpdateRequest request) {
    User user = userRepository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    user.setRole(request.role());
    userRepository.save(user);
    return toUserDto(user);
  }

  @Transactional
  public UserDto updateUserLock(Long id, boolean locked) {
    User user = userRepository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    user.setLocked(locked);
    userRepository.save(user);
    return toUserDto(user);
  }

  private UserDto toUserDto(User u) {
    return new UserDto(
        u.getId(),
        u.getEmail(),
        u.getFullName(),
        u.getPhone(),
        u.getAddress(),
        u.getAvatarUrl(),
        u.getProvider(),
        u.getRole(),
        u.isLocked(),
        u.getCreatedAt(),
        u.getUpdatedAt());
  }
}
