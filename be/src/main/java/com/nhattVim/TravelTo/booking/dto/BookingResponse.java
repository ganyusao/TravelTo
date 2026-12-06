package com.nhattVim.TravelTo.booking.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record BookingResponse(
        Long id,
        Long tourId,
        Long departureId,
        String tourTitle,
        String provinceName,
        String departureLocation,
        String destinationLocation,
        int tourDays,
        int tourNights,
        LocalDate travelDate,
        int guests,
        int adultGuests,
        int childGuests,
        int toddlerGuests,
        int infantGuests,
        BigDecimal totalPrice,
        BigDecimal discountAmount,
        String voucherCode,
        String paymentMethod,
        String cancelReason,
        String status,
        Instant createdAt,
        String customerEmail,
        String customerName,
        String contactName,
        String contactPhone,
        String contactNotes) {
}
