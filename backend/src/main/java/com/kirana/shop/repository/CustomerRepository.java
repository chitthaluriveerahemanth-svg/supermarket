package com.kirana.shop.repository;

import com.kirana.shop.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {
    Optional<Customer> findByUserId(Long userId);
    Optional<Customer> findByUserUsername(String username);
    Optional<Customer> findByPhone(String phone);
    Boolean existsByPhone(String phone);
    Boolean existsByEmail(String email);

    List<Customer> findByOutstandingCreditGreaterThanOrderByOutstandingCreditDesc(BigDecimal zero);

    @Query("SELECT COALESCE(SUM(c.outstandingCredit), 0) FROM Customer c")
    BigDecimal sumTotalOutstandingCredit();
}
