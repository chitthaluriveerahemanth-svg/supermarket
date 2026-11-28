package com.kirana.shop.dto;

import com.kirana.shop.model.Customer;
import com.kirana.shop.model.Payment;
import com.kirana.shop.model.Product;
import com.kirana.shop.model.Purchase;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class AdminDashboardResponse {
    private long totalCustomers;
    private long totalProducts;
    private BigDecimal todaySales;
    private BigDecimal totalSales;
    private BigDecimal totalPayments;
    private BigDecimal totalOutstandingCredit;
    private long lowStockCount;

    private List<Purchase> recentPurchases;
    private List<Payment> recentPayments;
    private List<Customer> customerCreditList;
    private List<Product> lowStockProducts;

    private List<Map<String, Object>> salesChart;
    private List<Map<String, Object>> paymentsChart;
    private List<Map<String, Object>> creditDistribution;

    public AdminDashboardResponse() {
    }

    public long getTotalCustomers() {
        return totalCustomers;
    }

    public void setTotalCustomers(long totalCustomers) {
        this.totalCustomers = totalCustomers;
    }

    public long getTotalProducts() {
        return totalProducts;
    }

    public void setTotalProducts(long totalProducts) {
        this.totalProducts = totalProducts;
    }

    public BigDecimal getTodaySales() {
        return todaySales;
    }

    public void setTodaySales(BigDecimal todaySales) {
        this.todaySales = todaySales;
    }

    public BigDecimal getTotalSales() {
        return totalSales;
    }

    public void setTotalSales(BigDecimal totalSales) {
        this.totalSales = totalSales;
    }

    public BigDecimal getTotalPayments() {
        return totalPayments;
    }

    public void setTotalPayments(BigDecimal totalPayments) {
        this.totalPayments = totalPayments;
    }

    public BigDecimal getTotalOutstandingCredit() {
        return totalOutstandingCredit;
    }

    public void setTotalOutstandingCredit(BigDecimal totalOutstandingCredit) {
        this.totalOutstandingCredit = totalOutstandingCredit;
    }

    public long getLowStockCount() {
        return lowStockCount;
    }

    public void setLowStockCount(long lowStockCount) {
        this.lowStockCount = lowStockCount;
    }

    public List<Purchase> getRecentPurchases() {
        return recentPurchases;
    }

    public void setRecentPurchases(List<Purchase> recentPurchases) {
        this.recentPurchases = recentPurchases;
    }

    public List<Payment> getRecentPayments() {
        return recentPayments;
    }

    public void setRecentPayments(List<Payment> recentPayments) {
        this.recentPayments = recentPayments;
    }

    public List<Customer> getCustomerCreditList() {
        return customerCreditList;
    }

    public void setCustomerCreditList(List<Customer> customerCreditList) {
        this.customerCreditList = customerCreditList;
    }

    public List<Product> getLowStockProducts() {
        return lowStockProducts;
    }

    public void setLowStockProducts(List<Product> lowStockProducts) {
        this.lowStockProducts = lowStockProducts;
    }

    public List<Map<String, Object>> getSalesChart() {
        return salesChart;
    }

    public void setSalesChart(List<Map<String, Object>> salesChart) {
        this.salesChart = salesChart;
    }

    public List<Map<String, Object>> getPaymentsChart() {
        return paymentsChart;
    }

    public void setPaymentsChart(List<Map<String, Object>> paymentsChart) {
        this.paymentsChart = paymentsChart;
    }

    public List<Map<String, Object>> getCreditDistribution() {
        return creditDistribution;
    }

    public void setCreditDistribution(List<Map<String, Object>> creditDistribution) {
        this.creditDistribution = creditDistribution;
    }
}
