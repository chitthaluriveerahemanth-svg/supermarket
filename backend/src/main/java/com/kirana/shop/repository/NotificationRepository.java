package com.kirana.shop.repository;

import com.kirana.shop.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<Notification> findByCustomerIdOrCustomerIsNullOrderByCreatedAtDesc(Long customerId);

    @Query("SELECT n FROM Notification n WHERE n.customer.id = :customerId OR (n.customer IS NULL AND n.type <> 'LOW_STOCK') ORDER BY n.createdAt DESC")
    List<Notification> findCustomerVisibleNotifications(@Param("customerId") Long customerId);

    @Query("SELECT n FROM Notification n WHERE n.customer IS NULL AND n.type <> 'LOW_STOCK' ORDER BY n.createdAt DESC")
    List<Notification> findCustomerBroadcastNotifications();

    List<Notification> findAllByOrderByCreatedAtDesc();
    List<Notification> findTop10ByOrderByCreatedAtDesc();
    long countByCustomerIdAndIsReadFalse(Long customerId);
    long countByIsReadFalse();
}
