package com.kirana.shop.repository;

import com.kirana.shop.model.Purchase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PurchaseRepository extends JpaRepository<Purchase, Long> {
    List<Purchase> findByCustomerIdOrderByPurchaseDateDesc(Long customerId);
    List<Purchase> findAllByOrderByPurchaseDateDesc();

    @Query("SELECT COALESCE(SUM(p.totalAmount), 0) FROM Purchase p")
    BigDecimal sumTotalSales();

    @Query("SELECT COALESCE(SUM(p.totalAmount), 0) FROM Purchase p WHERE p.purchaseDate >= :start AND p.purchaseDate <= :end")
    BigDecimal sumSalesBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT p FROM Purchase p WHERE p.purchaseDate >= :start AND p.purchaseDate <= :end ORDER BY p.purchaseDate DESC")
    List<Purchase> findPurchasesBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    List<Purchase> findTop10ByOrderByPurchaseDateDesc();
    List<Purchase> findTop5ByCustomerIdOrderByPurchaseDateDesc(Long customerId);
}
