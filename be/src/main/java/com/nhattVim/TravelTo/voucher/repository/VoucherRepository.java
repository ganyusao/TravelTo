package com.nhattVim.TravelTo.voucher.repository;

import com.nhattVim.TravelTo.voucher.entity.Voucher;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VoucherRepository extends JpaRepository<Voucher, Long> {
  Optional<Voucher> findByCodeIgnoreCase(String code);
  List<Voucher> findByActiveTrueAndExpiresAtGreaterThanEqualOrderByExpiresAtAsc(LocalDate date);
}
