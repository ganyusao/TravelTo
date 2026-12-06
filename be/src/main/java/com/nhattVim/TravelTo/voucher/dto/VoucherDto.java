package com.nhattVim.TravelTo.voucher.dto;

import com.nhattVim.TravelTo.voucher.entity.DiscountType;
import java.math.BigDecimal;
import java.time.LocalDate;

public record VoucherDto(
    Long id,
    String code,
    String description,
    DiscountType discountType,
    BigDecimal discountValue,
    BigDecimal minOrderValue,
    BigDecimal maxDiscount,
    int usageLimit,
    int usedCount,
    LocalDate expiresAt,
    boolean active
) {}
