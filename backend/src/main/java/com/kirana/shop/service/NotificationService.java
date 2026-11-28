package com.kirana.shop.service;

import com.kirana.shop.dto.NotificationRequest;
import com.kirana.shop.exception.ResourceNotFoundException;
import com.kirana.shop.model.Customer;
import com.kirana.shop.model.Notification;
import com.kirana.shop.model.NotificationRead;
import com.kirana.shop.repository.CustomerRepository;
import com.kirana.shop.repository.NotificationReadRepository;
import com.kirana.shop.repository.NotificationRepository;
import com.kirana.shop.security.AuthorizationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private NotificationReadRepository notificationReadRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private AuthorizationService authorizationService;

    public List<Notification> getAllNotifications() {
        return notificationRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<Notification> getCustomerNotifications(Long customerId) {
        List<Notification> visible = notificationRepository.findCustomerVisibleNotifications(customerId);
        Set<Long> readBroadcastIds = notificationReadRepository.findReadNotificationIdsByCustomerId(customerId);
        return visible.stream()
                .map(n -> n.getCustomer() == null ? copyWithReadState(n, readBroadcastIds.contains(n.getId())) : n)
                .collect(Collectors.toList());
    }

    @Transactional
    public Notification createNotification(NotificationRequest request) {
        Customer customer = null;
        if (request.getCustomerId() != null) {
            customer = customerRepository.findById(request.getCustomerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + request.getCustomerId()));
        }

        Notification notification = new Notification(
                customer,
                request.getTitle(),
                request.getMessage(),
                request.getType() != null ? request.getType() : "GENERAL"
        );

        return notificationRepository.save(notification);
    }

    @Transactional
    public Notification markAsRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with id: " + id));

        // Broadcast notifications track read state per customer without mutating shared row
        if (notification.getCustomer() == null && !authorizationService.isAdmin()) {
            Long currentCustomerId = authorizationService.getCurrentCustomerId();
            if (currentCustomerId != null && !notificationReadRepository.existsByNotificationIdAndCustomerId(id, currentCustomerId)) {
                Customer customer = customerRepository.getReferenceById(currentCustomerId);
                notificationReadRepository.save(new NotificationRead(notification, customer));
            }
            return copyWithReadState(notification, true);
        }

        notification.setIsRead(true);
        return notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(Long customerId) {
        if (customerId != null) {
            List<Notification> customerNotifications = notificationRepository.findByCustomerIdOrderByCreatedAtDesc(customerId);
            for (Notification n : customerNotifications) {
                n.setIsRead(true);
            }
            notificationRepository.saveAll(customerNotifications);

            Set<Long> alreadyReadIds = notificationReadRepository.findReadNotificationIdsByCustomerId(customerId);
            List<Notification> broadcasts = notificationRepository.findCustomerBroadcastNotifications();
            Customer customer = customerRepository.getReferenceById(customerId);
            List<NotificationRead> newReads = broadcasts.stream()
                    .filter(b -> !alreadyReadIds.contains(b.getId()))
                    .map(b -> new NotificationRead(b, customer))
                    .collect(Collectors.toList());
            if (!newReads.isEmpty()) {
                notificationReadRepository.saveAll(newReads);
            }
        } else {
            List<Notification> allNotifications = notificationRepository.findAll();
            for (Notification n : allNotifications) {
                n.setIsRead(true);
            }
            notificationRepository.saveAll(allNotifications);
        }
    }

    private Notification copyWithReadState(Notification source, boolean isRead) {
        Notification copy = new Notification(source.getCustomer(), source.getTitle(), source.getMessage(), source.getType());
        copy.setId(source.getId());
        copy.setIsRead(isRead);
        copy.setCreatedAt(source.getCreatedAt());
        return copy;
    }
}
