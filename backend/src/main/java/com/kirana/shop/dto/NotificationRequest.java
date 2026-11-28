package com.kirana.shop.dto;

import jakarta.validation.constraints.NotBlank;

public class NotificationRequest {
    private Long customerId; // null for broadcast

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Message is required")
    private String message;

    private String type; // CREDIT_DUE, PAYMENT_RECEIVED, PURCHASE, LOW_STOCK, GENERAL

    public NotificationRequest() {
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }
}
