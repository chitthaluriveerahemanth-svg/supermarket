package com.kirana.shop.service;

import com.kirana.shop.dto.AdminDashboardResponse;
import com.kirana.shop.dto.CustomerDashboardResponse;
import com.kirana.shop.exception.ResourceNotFoundException;
import com.kirana.shop.model.*;
import com.kirana.shop.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private PurchaseRepository purchaseRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private NotificationService notificationService;

    public AdminDashboardResponse getAdminDashboard() {
        AdminDashboardResponse response = new AdminDashboardResponse();

        response.setTotalCustomers(customerRepository.count());
        response.setTotalProducts(productRepository.count());

        LocalDateTime startOfToday = LocalDateTime.of(LocalDate.now(), LocalTime.MIN);
        LocalDateTime endOfToday = LocalDateTime.of(LocalDate.now(), LocalTime.MAX);

        BigDecimal todaySales = purchaseRepository.sumSalesBetween(startOfToday, endOfToday);
        response.setTodaySales(todaySales != null ? todaySales : BigDecimal.ZERO);

        BigDecimal totalSales = purchaseRepository.sumTotalSales();
        response.setTotalSales(totalSales != null ? totalSales : BigDecimal.ZERO);

        BigDecimal totalPayments = paymentRepository.sumTotalPayments();
        response.setTotalPayments(totalPayments != null ? totalPayments : BigDecimal.ZERO);

        BigDecimal totalCredit = customerRepository.sumTotalOutstandingCredit();
        response.setTotalOutstandingCredit(totalCredit != null ? totalCredit : BigDecimal.ZERO);

        response.setLowStockCount(productRepository.countLowStockProducts());

        response.setRecentPurchases(purchaseRepository.findTop10ByOrderByPurchaseDateDesc());
        response.setRecentPayments(paymentRepository.findTop10ByOrderByPaymentDateDesc());
        response.setCustomerCreditList(customerRepository.findByOutstandingCreditGreaterThanOrderByOutstandingCreditDesc(BigDecimal.ZERO));
        response.setLowStockProducts(productRepository.findLowStockProducts());

        // 1. Sales Trend Chart (Last 7 days)
        List<Map<String, Object>> salesChart = new ArrayList<>();
        DateTimeFormatter dayFormatter = DateTimeFormatter.ofPattern("MMM dd");
        for (int i = 6; i >= 0; i--) {
            LocalDate date = LocalDate.now().minusDays(i);
            LocalDateTime dayStart = LocalDateTime.of(date, LocalTime.MIN);
            LocalDateTime dayEnd = LocalDateTime.of(date, LocalTime.MAX);
            BigDecimal daySales = purchaseRepository.sumSalesBetween(dayStart, dayEnd);
            BigDecimal dayPayments = paymentRepository.sumPaymentsBetween(dayStart, dayEnd);

            Map<String, Object> dayMap = new HashMap<>();
            dayMap.put("date", date.format(dayFormatter));
            dayMap.put("sales", daySales != null ? daySales : BigDecimal.ZERO);
            dayMap.put("payments", dayPayments != null ? dayPayments : BigDecimal.ZERO);
            salesChart.add(dayMap);
        }
        response.setSalesChart(salesChart);

        // 2. Payments by Method Chart
        List<Payment> allPayments = paymentRepository.findAll();
        Map<String, BigDecimal> methodSums = allPayments.stream()
                .collect(Collectors.groupingBy(
                        Payment::getPaymentMethod,
                        Collectors.reducing(BigDecimal.ZERO, Payment::getAmount, BigDecimal::add)
                ));
        List<Map<String, Object>> paymentsChart = new ArrayList<>();
        for (Map.Entry<String, BigDecimal> entry : methodSums.entrySet()) {
            Map<String, Object> item = new HashMap<>();
            item.put("method", entry.getKey());
            item.put("amount", entry.getValue());
            paymentsChart.add(item);
        }
        response.setPaymentsChart(paymentsChart);

        // 3. Top Debtors Distribution
        List<Customer> topDebtors = customerRepository.findByOutstandingCreditGreaterThanOrderByOutstandingCreditDesc(BigDecimal.ZERO)
                .stream().limit(5).collect(Collectors.toList());
        List<Map<String, Object>> creditDistribution = new ArrayList<>();
        for (Customer c : topDebtors) {
            Map<String, Object> item = new HashMap<>();
            item.put("customerName", c.getName());
            item.put("credit", c.getOutstandingCredit());
            creditDistribution.add(item);
        }
        response.setCreditDistribution(creditDistribution);

        return response;
    }

    public CustomerDashboardResponse getCustomerDashboard(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + customerId));

        CustomerDashboardResponse response = new CustomerDashboardResponse();
        response.setCustomer(customer);
        response.setTotalPurchases(customer.getTotalPurchases());
        response.setTotalPaid(customer.getTotalPaid());
        response.setRemainingCredit(customer.getOutstandingCredit());

        List<Purchase> purchases = purchaseRepository.findTop5ByCustomerIdOrderByPurchaseDateDesc(customerId);
        response.setRecentPurchases(purchases);

        List<Payment> payments = paymentRepository.findTop5ByCustomerIdOrderByPaymentDateDesc(customerId);
        response.setPaymentHistory(payments);

        List<Notification> notifications = notificationService.getCustomerNotifications(customerId);
        response.setNotifications(notifications);

        // Flatten purchased items from recent purchases
        List<PurchaseItem> items = new ArrayList<>();
        for (Purchase p : purchases) {
            if (p.getItems() != null) {
                items.addAll(p.getItems());
            }
        }
        response.setPurchasedItems(items);

        return response;
    }
}
