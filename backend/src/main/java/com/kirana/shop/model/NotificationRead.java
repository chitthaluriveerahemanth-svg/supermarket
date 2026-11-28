package com.kirana.shop.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "notification_reads",
    uniqueConstraints = @UniqueConstraint(name = "uk_notif_read_customer", columnNames = {"notification_id", "customer_id"})
)
public class NotificationRead {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "notification_id", nullable = false)
    private Notification notification;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(name = "read_at", updatable = false)
    private LocalDateTime readAt;

    public NotificationRead() {
    }

    public NotificationRead(Notification notification, Customer customer) {
        this.notification = notification;
        this.customer = customer;
    }

    @PrePersist
    protected void onCreate() {
        this.readAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Notification getNotification() {
        return notification;
    }

    public Customer getCustomer() {
        return customer;
    }

    public LocalDateTime getReadAt() {
        return readAt;
    }
}
