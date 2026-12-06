package com.nhattVim.TravelTo.voucher.controller;

import com.nhattVim.TravelTo.voucher.dto.VoucherDto;
import com.nhattVim.TravelTo.voucher.dto.VoucherUpsertRequest;
import com.nhattVim.TravelTo.voucher.dto.VoucherValidationResponse;
import com.nhattVim.TravelTo.voucher.service.VoucherService;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class VoucherController {

  private final VoucherService voucherService;

  @GetMapping("/vouchers/active")
  public ResponseEntity<List<VoucherDto>> getActiveVouchers() {
    return ResponseEntity.ok(voucherService.getActiveVouchers());
  }

  @GetMapping("/vouchers/validate")
  public ResponseEntity<VoucherValidationResponse> validateVoucher(
      @RequestParam String code,
      @RequestParam BigDecimal amount) {
    return ResponseEntity.ok(voucherService.validateVoucher(code, amount));
  }

  @GetMapping("/admin/vouchers")
  public ResponseEntity<List<VoucherDto>> getAdminVouchers() {
    return ResponseEntity.ok(voucherService.getAllAdminVouchers());
  }

  @PostMapping("/admin/vouchers")
  public ResponseEntity<VoucherDto> createVoucher(@Valid @RequestBody VoucherUpsertRequest request) {
    return ResponseEntity.ok(voucherService.createVoucher(request));
  }

  @PutMapping("/admin/vouchers/{id}")
  public ResponseEntity<VoucherDto> updateVoucher(
      @PathVariable Long id,
      @Valid @RequestBody VoucherUpsertRequest request) {
    return ResponseEntity.ok(voucherService.updateVoucher(id, request));
  }

  @DeleteMapping("/admin/vouchers/{id}")
  public ResponseEntity<Void> deleteVoucher(@PathVariable Long id) {
    voucherService.deleteVoucher(id);
    return ResponseEntity.noContent().build();
  }
}
