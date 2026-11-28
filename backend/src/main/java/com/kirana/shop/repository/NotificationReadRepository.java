package com.kirana.shop.repository;

import com.kirana.shop.model.NotificationRead;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Set;

@Repository
public interface NotificationReadRepository extends JpaRepository<NotificationRead, Long> {
    boolean existsByNotificationIdAndCustomerId(Long notificationId, Long customerId);

    @Query("SELECT nr.notification.id FROM NotificationRead nr WHERE nr.customer.id = :customerId")
    Set<Long> findReadNotificationIdsByCustomerId(@Param("customerId") Long customerId);
}
