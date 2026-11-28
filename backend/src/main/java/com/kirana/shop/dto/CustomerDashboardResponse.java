package com.kirana.shop.dto;

import com.kirana.shop.model.Customer;
import com.kirana.shop.model.Notification;
import com.kirana.shop.model.Payment;
import com.kirana.shop.model.Purchase;
import com.kirana.shop.model.PurchaseItem;

import java.math.BigDecimal;
import java.util.List;

public class CustomerDashboardResponse {
    private Customer customer;
    private BigDecimal totalPurchases;
    private BigDecimal totalPaid;
    private BigDecimal remainingCredit;
    private List<Purchase> recentPurchases;
    private List<Payment> paymentHistory;
    private List<Notification> notifications;
    private List<PurchaseItem> purchasedItems;

    public CustomerDashboardResponse() {
    }

    public Customer getCustomer() {
        return customer;
    }

    public void setCustomer(Customer customer) {
        this.customer = customer;
    }

    public BigDecimal getTotalPurchases() {
        return totalPurchases;
    }

    public void setTotalPurchases(BigDecimal totalPurchases) {
        this.totalPurchases = totalPurchases;
    }

    public BigDecimal getTotalPaid() {
        return totalPaid;
    }

    public void setTotalPaid(BigDecimal totalPaid) {
        this.totalPaid = totalPaid;
    }

    public BigDecimal getRemainingCredit() {
        return remainingCredit;
    }

    public void setRemainingCredit(BigDecimal remainingCredit) {
        this.remainingCredit = remainingCredit;
    }

    public List<Purchase> getRecentPurchases() {
        return recentPurchases;
    }

    public void setRecentPurchases(List<Purchase> recentPurchases) {
        this.recentPurchases = recentPurchases;
    }

    public List<Payment> getPaymentHistory() {
        return paymentHistory;
    }

    public void setPaymentHistory(List<Payment> paymentHistory) {
        this.paymentHistory = paymentHistory;
    }

    public List<Notification> getNotifications() {
        return notifications;
    }

    public void setNotifications(List<Notification> notifications) {
        this.notifications = notifications;
    }

    public List<PurchaseItem> getPurchasedItems() {
        return purchasedItems;
    }

    public void setPurchasedItems(List<PurchaseItem> purchasedItems) {
        this.purchasedItems = purchasedItems;
    }
}
