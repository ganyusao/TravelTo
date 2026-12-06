package com.nhattVim.TravelTo.voucher.dto;

import com.nhattVim.TravelTo.voucher.entity.DiscountType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public record VoucherUpsertRequest(
    @NotBlank(message = "Mã giảm giá không được để trống") String code,
    @NotBlank(message = "Mô tả không được để trống") String description,
    @NotNull(message = "Loại giảm giá không được để trống") DiscountType discountType,
    @NotNull @DecimalMin("1") BigDecimal discountValue,
    BigDecimal minOrderValue,
    BigDecimal maxDiscount,
    @Min(1) int usageLimit,
    @NotNull(message = "Ngày hết hạn không được để trống") LocalDate expiresAt,
    boolean active
) {}
