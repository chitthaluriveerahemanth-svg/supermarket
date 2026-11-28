package com.kirana.shop.controller;

import com.kirana.shop.dto.NotificationRequest;
import com.kirana.shop.model.Notification;
import com.kirana.shop.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Notification>> getAllNotifications() {
        return ResponseEntity.ok(notificationService.getAllNotifications());
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("@authz.canAccessCustomer(#customerId)")
    public ResponseEntity<List<Notification>> getCustomerNotifications(@PathVariable Long customerId) {
        return ResponseEntity.ok(notificationService.getCustomerNotifications(customerId));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Notification> createNotification(@Valid @RequestBody NotificationRequest request) {
        Notification notification = notificationService.createNotification(request);
        return new ResponseEntity<>(notification, HttpStatus.CREATED);
    }

    @PutMapping("/{id}/read")
    @PreAuthorize("@authz.canAccessNotification(#id)")
    public ResponseEntity<Notification> markAsRead(@PathVariable Long id) {
        Notification notification = notificationService.markAsRead(id);
        return ResponseEntity.ok(notification);
    }

    @PutMapping("/read-all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> markAllAdminAsRead() {
        notificationService.markAllAsRead(null);
        Map<String, String> response = new HashMap<>();
        response.put("message", "All notifications marked as read");
        return ResponseEntity.ok(response);
    }

    @PutMapping("/customer/{customerId}/read-all")
    @PreAuthorize("@authz.canAccessCustomer(#customerId)")
    public ResponseEntity<Map<String, String>> markAllAsRead(@PathVariable Long customerId) {
        notificationService.markAllAsRead(customerId);
        Map<String, String> response = new HashMap<>();
        response.put("message", "All notifications marked as read");
        return ResponseEntity.ok(response);
    }
}
