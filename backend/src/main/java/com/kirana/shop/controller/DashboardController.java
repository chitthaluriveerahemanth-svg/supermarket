package com.kirana.shop.controller;

import com.kirana.shop.dto.AdminDashboardResponse;
import com.kirana.shop.dto.CustomerDashboardResponse;
import com.kirana.shop.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired
    private DashboardService dashboardService;

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminDashboardResponse> getAdminDashboard() {
        return ResponseEntity.ok(dashboardService.getAdminDashboard());
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("@authz.canAccessCustomer(#customerId)")
    public ResponseEntity<CustomerDashboardResponse> getCustomerDashboard(@PathVariable Long customerId) {
        return ResponseEntity.ok(dashboardService.getCustomerDashboard(customerId));
    }
}
