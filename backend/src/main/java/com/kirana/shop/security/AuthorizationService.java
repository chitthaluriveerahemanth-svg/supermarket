package com.kirana.shop.security;

import com.kirana.shop.model.Customer;
import com.kirana.shop.model.Notification;
import com.kirana.shop.model.Purchase;
import com.kirana.shop.repository.CustomerRepository;
import com.kirana.shop.repository.NotificationRepository;
import com.kirana.shop.repository.PurchaseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service("authz")
public class AuthorizationService {

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private PurchaseRepository purchaseRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    public boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return false;
        }
        return auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }

    public String getCurrentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return null;
        }
        return auth.getName();
    }

    public Long getCurrentCustomerId() {
        String username = getCurrentUsername();
        if (username == null) {
            return null;
        }
        return customerRepository.findByUserUsername(username)
                .map(Customer::getId)
                .orElse(null);
    }

    public boolean canAccessCustomer(Long customerId) {
        if (isAdmin()) {
            return true;
        }
        String username = getCurrentUsername();
        if (username == null || customerId == null) {
            return false;
        }
        Optional<Customer> customerOpt = customerRepository.findById(customerId);
        return customerOpt.isPresent()
                && customerOpt.get().getUser() != null
                && username.equals(customerOpt.get().getUser().getUsername());
    }

    public boolean canAccessPurchase(Long purchaseId) {
        if (isAdmin()) {
            return true;
        }
        String username = getCurrentUsername();
        if (username == null || purchaseId == null) {
            return false;
        }
        Optional<Purchase> purchaseOpt = purchaseRepository.findById(purchaseId);
        return purchaseOpt.isPresent()
                && purchaseOpt.get().getCustomer() != null
                && purchaseOpt.get().getCustomer().getUser() != null
                && username.equals(purchaseOpt.get().getCustomer().getUser().getUsername());
    }

    public boolean canAccessNotification(Long notificationId) {
        if (isAdmin()) {
            return true;
        }
        String username = getCurrentUsername();
        if (username == null || notificationId == null) {
            return false;
        }
        Optional<Notification> notifOpt = notificationRepository.findById(notificationId);
        if (notifOpt.isEmpty()) {
            return false;
        }
        Notification notification = notifOpt.get();
        if (notification.getCustomer() == null) {
            return !"LOW_STOCK".equals(notification.getType()) && getCurrentCustomerId() != null;
        }
        return notification.getCustomer().getUser() != null
                && username.equals(notification.getCustomer().getUser().getUsername());
    }
}
