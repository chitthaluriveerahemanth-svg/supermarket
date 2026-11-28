package com.kirana.shop.service;

import com.kirana.shop.dto.PaymentRequest;
import com.kirana.shop.exception.BadRequestException;
import com.kirana.shop.exception.ResourceNotFoundException;
import com.kirana.shop.model.Customer;
import com.kirana.shop.model.Notification;
import com.kirana.shop.model.Payment;
import com.kirana.shop.repository.CustomerRepository;
import com.kirana.shop.repository.NotificationRepository;
import com.kirana.shop.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    public List<Payment> getAllPayments() {
        return paymentRepository.findAllByOrderByPaymentDateDesc();
    }

    public List<Payment> getPaymentsByCustomerId(Long customerId) {
        return paymentRepository.findByCustomerIdOrderByPaymentDateDesc(customerId);
    }

    @Transactional
    public Payment recordPayment(PaymentRequest request) {
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + request.getCustomerId()));

        if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Payment amount must be greater than zero");
        }

        BigDecimal currentCredit = customer.getOutstandingCredit() != null
                ? customer.getOutstandingCredit()
                : BigDecimal.ZERO;
        if (currentCredit.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Customer has no outstanding credit balance to settle");
        }
        if (request.getAmount().compareTo(currentCredit) > 0) {
            throw new BadRequestException("Payment amount cannot exceed customer's outstanding credit balance of ₹" + currentCredit);
        }

        Payment payment = new Payment();
        payment.setPaymentNumber("PAY-" + System.currentTimeMillis() + "-" + (int)(Math.random() * 900 + 100));
        payment.setCustomer(customer);
        payment.setAmount(request.getAmount());
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setNotes(request.getNotes());
        payment.setPaymentDate(LocalDateTime.now());

        Payment savedPayment = paymentRepository.save(payment);

        // Update customer balance:
        // Customer totalPaid increases by payment amount
        // Customer outstandingCredit decreases by payment amount
        customer.setTotalPaid(customer.getTotalPaid().add(request.getAmount()));
        BigDecimal newOutstandingCredit = customer.getOutstandingCredit().subtract(request.getAmount());
        if (newOutstandingCredit.compareTo(BigDecimal.ZERO) < 0) {
            newOutstandingCredit = BigDecimal.ZERO; // No negative credit
        }
        customer.setOutstandingCredit(newOutstandingCredit);
        customerRepository.save(customer);

        // Auto-generate notification
        Notification notification = new Notification(
                customer,
                "Payment Received: ₹" + request.getAmount(),
                "Your payment of ₹" + request.getAmount() + " has been received via " + request.getPaymentMethod() +
                        ". (Ref #" + savedPayment.getPaymentNumber() + "). Your current outstanding balance is ₹" + newOutstandingCredit + ".",
                "PAYMENT_RECEIVED"
        );
        notificationRepository.save(notification);

        return savedPayment;
    }
}
