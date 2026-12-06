package com.nhattVim.TravelTo.booking.entity;

import com.nhattVim.TravelTo.common.model.BaseAuditEntity;
import com.nhattVim.TravelTo.tour.entity.TourDeparture;
import com.nhattVim.TravelTo.tour.entity.Tour;
import com.nhattVim.TravelTo.user.entity.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "bookings")
public class Booking extends BaseAuditEntity {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "user_id", nullable = false)
  private User user;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "tour_id", nullable = false)
  private Tour tour;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "departure_id")
  private TourDeparture departure;

  @Column(nullable = false)
  private LocalDate travelDate;

  @Column(nullable = false)
  private int guests; // Total seat-occupying guests (adults + children + toddlers)

  @Builder.Default
  @Column(nullable = false, columnDefinition = "int default 1")
  private int adultGuests = 1;

  @Builder.Default
  @Column(nullable = false, columnDefinition = "int default 0")
  private int childGuests = 0;

  @Builder.Default
  @Column(nullable = false, columnDefinition = "int default 0")
  private int toddlerGuests = 0;

  @Builder.Default
  @Column(nullable = false, columnDefinition = "int default 0")
  private int infantGuests = 0;

  @Column(nullable = false, precision = 12, scale = 2)
  private BigDecimal totalPrice;

  @Column(length = 255)
  private String contactName;

  @Column(length = 20)
  private String contactPhone;

  @Column(length = 1000)
  private String contactNotes;

  @Column(length = 40)
  private String voucherCode;

  @Builder.Default
  @Column(precision = 12, scale = 2)
  private BigDecimal discountAmount = BigDecimal.ZERO;

  @Builder.Default
  @Column(length = 30)
  private String paymentMethod = "VNPAY";

  @Column(length = 500)
  private String cancelReason;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private BookingStatus status;
}
