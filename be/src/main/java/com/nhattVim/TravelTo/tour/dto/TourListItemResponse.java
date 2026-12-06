package com.nhattVim.TravelTo.tour.dto;

import java.math.BigDecimal;
import java.util.List;

public record TourListItemResponse(
        Long id,
        String title,
        String summary,
        BigDecimal price,
        int days,
        int nights,
        String imageUrl,
        String provinceCode,
        String provinceName,
        String departureLocation,
        String destinationLocation,
        int slotsAvailable,
        List<String> nextDepartures,
        String transport,
        Double averageRating,
        long reviewCount) {
}
