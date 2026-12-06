package com.nhattVim.TravelTo.voucher.service;

import com.nhattVim.TravelTo.common.exception.BadRequestException;
import com.nhattVim.TravelTo.common.exception.NotFoundException;
import com.nhattVim.TravelTo.voucher.dto.VoucherDto;
import com.nhattVim.TravelTo.voucher.dto.VoucherUpsertRequest;
import com.nhattVim.TravelTo.voucher.dto.VoucherValidationResponse;
import com.nhattVim.TravelTo.voucher.entity.DiscountType;
import com.nhattVim.TravelTo.voucher.entity.Voucher;
import com.nhattVim.TravelTo.voucher.repository.VoucherRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class VoucherService {

  private final VoucherRepository voucherRepository;

  @Transactional(readOnly = true)
  public List<VoucherDto> getActiveVouchers() {
    return voucherRepository
        .findByActiveTrueAndExpiresAtGreaterThanEqualOrderByExpiresAtAsc(LocalDate.now())
        .stream()
        .filter(v -> v.getUsedCount() < v.getUsageLimit())
        .map(this::toDto)
        .toList();
  }

  @Transactional(readOnly = true)
  public List<VoucherDto> getAllAdminVouchers() {
    return voucherRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
        .stream()
        .map(this::toDto)
        .toList();
  }

  @Transactional(readOnly = true)
  public VoucherValidationResponse validateVoucher(String rawCode, BigDecimal orderAmount) {
    String code = rawCode == null ? "" : rawCode.trim().toUpperCase(Locale.ROOT);
    if (code.isBlank()) {
      return new VoucherValidationResponse(false, code, "Vui lòng nhập mã giảm giá", BigDecimal.ZERO, orderAmount);
    }

    Voucher voucher = voucherRepository.findByCodeIgnoreCase(code).orElse(null);
    if (voucher == null || !voucher.isActive()) {
      return new VoucherValidationResponse(false, code, "Mã giảm giá không tồn tại hoặc đã ngưng áp dụng", BigDecimal.ZERO, orderAmount);
    }
    if (voucher.getExpiresAt().isBefore(LocalDate.now())) {
      return new VoucherValidationResponse(false, code, "Mã giảm giá đã hết hạn sử dụng", BigDecimal.ZERO, orderAmount);
    }
    if (voucher.getUsedCount() >= voucher.getUsageLimit()) {
      return new VoucherValidationResponse(false, code, "Mã giảm giá đã hết lượt sử dụng", BigDecimal.ZERO, orderAmount);
    }
    if (orderAmount.compareTo(voucher.getMinOrderValue()) < 0) {
      return new VoucherValidationResponse(
          false,
          voucher.getCode(),
          String.format("Đơn hàng tối thiểu %,d đ để áp dụng mã này", voucher.getMinOrderValue().longValue()),
          BigDecimal.ZERO,
          orderAmount);
    }

    BigDecimal discount = calculateDiscount(voucher, orderAmount);
    BigDecimal finalPrice = orderAmount.subtract(discount).max(BigDecimal.ZERO);
    return new VoucherValidationResponse(true, voucher.getCode(), "Áp dụng mã giảm giá thành công", discount, finalPrice);
  }

  @Transactional
  public BigDecimal consumeVoucher(String rawCode, BigDecimal orderAmount) {
    if (rawCode == null || rawCode.isBlank()) {
      return BigDecimal.ZERO;
    }
    Voucher voucher = voucherRepository.findByCodeIgnoreCase(rawCode.trim())
        .orElseThrow(() -> new BadRequestException("Mã giảm giá không tồn tại"));

    if (!voucher.isActive() || voucher.getExpiresAt().isBefore(LocalDate.now())) {
      throw new BadRequestException("Mã giảm giá đã hết hạn hoặc không còn hiệu lực");
    }
    if (voucher.getUsedCount() >= voucher.getUsageLimit()) {
      throw new BadRequestException("Mã giảm giá đã hết lượt sử dụng");
    }
    if (orderAmount.compareTo(voucher.getMinOrderValue()) < 0) {
      throw new BadRequestException("Đơn hàng chưa đạt giá trị tối thiểu cho mã giảm giá");
    }

    BigDecimal discount = calculateDiscount(voucher, orderAmount);
    voucher.setUsedCount(voucher.getUsedCount() + 1);
    voucherRepository.save(voucher);
    return discount;
  }

  @Transactional
  public VoucherDto createVoucher(VoucherUpsertRequest request) {
    String code = request.code().trim().toUpperCase(Locale.ROOT);
    if (voucherRepository.findByCodeIgnoreCase(code).isPresent()) {
      throw new BadRequestException("Mã giảm giá đã tồn tại");
    }
    Voucher voucher = new Voucher();
    applyUpsert(voucher, request, code);
    return toDto(voucherRepository.save(voucher));
  }

  @Transactional
  public VoucherDto updateVoucher(Long id, VoucherUpsertRequest request) {
    Voucher voucher = voucherRepository.findById(id)
        .orElseThrow(() -> new NotFoundException("Không tìm thấy mã giảm giá"));
    String code = request.code().trim().toUpperCase(Locale.ROOT);
    voucherRepository.findByCodeIgnoreCase(code)
        .filter(existing -> !existing.getId().equals(id))
        .ifPresent(existing -> {
          throw new BadRequestException("Mã giảm giá đã tồn tại");
        });
    applyUpsert(voucher, request, code);
    return toDto(voucherRepository.save(voucher));
  }

  @Transactional
  public void deleteVoucher(Long id) {
    if (!voucherRepository.existsById(id)) {
      throw new NotFoundException("Không tìm thấy mã giảm giá");
    }
    voucherRepository.deleteById(id);
  }

  private void applyUpsert(Voucher voucher, VoucherUpsertRequest request, String normalizedCode) {
    voucher.setCode(normalizedCode);
    voucher.setDescription(request.description().trim());
    voucher.setDiscountType(request.discountType());
    voucher.setDiscountValue(request.discountValue());
    voucher.setMinOrderValue(request.minOrderValue() != null ? request.minOrderValue() : BigDecimal.ZERO);
    voucher.setMaxDiscount(request.maxDiscount());
    voucher.setUsageLimit(request.usageLimit());
    voucher.setExpiresAt(request.expiresAt());
    voucher.setActive(request.active());
  }

  private BigDecimal calculateDiscount(Voucher voucher, BigDecimal orderAmount) {
    BigDecimal discount;
    if (voucher.getDiscountType() == DiscountType.PERCENT) {
      discount = orderAmount
          .multiply(voucher.getDiscountValue())
          .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
      if (voucher.getMaxDiscount() != null && voucher.getMaxDiscount().compareTo(BigDecimal.ZERO) > 0) {
        discount = discount.min(voucher.getMaxDiscount());
      }
    } else {
      discount = voucher.getDiscountValue();
    }
    return discount.min(orderAmount).max(BigDecimal.ZERO);
  }

  private VoucherDto toDto(Voucher v) {
    return new VoucherDto(
        v.getId(),
        v.getCode(),
        v.getDescription(),
        v.getDiscountType(),
        v.getDiscountValue(),
        v.getMinOrderValue(),
        v.getMaxDiscount(),
        v.getUsageLimit(),
        v.getUsedCount(),
        v.getExpiresAt(),
        v.isActive());
  }
}
