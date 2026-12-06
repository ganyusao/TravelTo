package com.nhattVim.TravelTo.voucher.entity;

import com.nhattVim.TravelTo.common.model.BaseAuditEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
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
@Table(name = "vouchers")
public class Voucher extends BaseAuditEntity {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, unique = true, length = 40)
  private String code;

  @Column(nullable = false, length = 240)
  private String description;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private DiscountType discountType;

  @Column(nullable = false, precision = 12, scale = 2)
  private BigDecimal discountValue;

  @Builder.Default
  @Column(nullable = false, precision = 12, scale = 2)
  private BigDecimal minOrderValue = BigDecimal.ZERO;

  @Column(precision = 12, scale = 2)
  private BigDecimal maxDiscount;

  @Builder.Default
  @Column(nullable = false)
  private int usageLimit = 100;

  @Builder.Default
  @Column(nullable = false)
  private int usedCount = 0;

  @Column(nullable = false)
  private LocalDate expiresAt;

  @Builder.Default
  @Column(nullable = false)
  private boolean active = true;
}
