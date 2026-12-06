package com.nhattVim.TravelTo.booking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class DashboardStatsDto {
    private BigDecimal totalRevenue;
    private long totalBookings;
    private long pendingBookings;
    private long confirmedBookings;
    private long completedBookings;
    private long cancelledBookings;
    private long totalUsers;
    private long totalTours;
    private List<MonthlyRevenueDto> monthlyRevenue;
    private List<TopTourDto> topTours;
    private List<BookingResponse> recentBookings;

    @Data
    @AllArgsConstructor
    public static class TopTourDto {
        private Long tourId;
        private String tourTitle;
        private String provinceName;
        private long bookingCount;
        private BigDecimal revenue;
    }
}
