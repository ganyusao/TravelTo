package com.nhattVim.TravelTo.booking.controller;

import com.nhattVim.TravelTo.booking.dto.DashboardStatsDto;
import com.nhattVim.TravelTo.booking.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsDto> getDashboardStats(
            @RequestParam(defaultValue = "6") int months) {
        return ResponseEntity.ok(dashboardService.getDashboardStats(months));
    }
}
