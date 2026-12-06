package com.nhattVim.TravelTo.voucher.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import com.nhattVim.TravelTo.voucher.entity.DiscountType;
import com.nhattVim.TravelTo.voucher.entity.Voucher;
import com.nhattVim.TravelTo.voucher.repository.VoucherRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class VoucherServiceTest {

  @Mock
  private VoucherRepository voucherRepository;

  @InjectMocks
  private VoucherService voucherService;

  @Test
  void validatePercentVoucherRespectsMaxDiscountCap() {
    Voucher v = Voucher.builder()
        .code("WELCOME10")
        .description("10% max 500k")
        .discountType(DiscountType.PERCENT)
        .discountValue(BigDecimal.valueOf(10))
        .minOrderValue(BigDecimal.valueOf(2000000))
        .maxDiscount(BigDecimal.valueOf(500000))
        .usageLimit(100)
        .usedCount(10)
        .expiresAt(LocalDate.now().plusDays(10))
        .active(true)
        .build();

    when(voucherRepository.findByCodeIgnoreCase("WELCOME10")).thenReturn(Optional.of(v));

    var res = voucherService.validateVoucher("welcome10", BigDecimal.valueOf(8000000));
    assertTrue(res.valid());
    assertEquals(BigDecimal.valueOf(500000), res.discountAmount());
    assertEquals(BigDecimal.valueOf(7500000), res.finalPrice());
  }

  @Test
  void validateVoucherRejectsBelowMinimumOrExpired() {
    Voucher expired = Voucher.builder()
        .code("OLD50")
        .description("Expired")
        .discountType(DiscountType.FIXED)
        .discountValue(BigDecimal.valueOf(50000))
        .minOrderValue(BigDecimal.ZERO)
        .usageLimit(10)
        .usedCount(0)
        .expiresAt(LocalDate.now().minusDays(1))
        .active(true)
        .build();

    when(voucherRepository.findByCodeIgnoreCase("OLD50")).thenReturn(Optional.of(expired));

    var res = voucherService.validateVoucher("OLD50", BigDecimal.valueOf(3000000));
    assertFalse(res.valid());
    assertEquals(BigDecimal.ZERO, res.discountAmount());
  }
}
