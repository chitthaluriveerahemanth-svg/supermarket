package com.kirana.shop.service;

import com.kirana.shop.dto.PurchaseItemRequest;
import com.kirana.shop.dto.PurchaseRequest;
import com.kirana.shop.exception.BadRequestException;
import com.kirana.shop.exception.InsufficientStockException;
import com.kirana.shop.exception.ResourceNotFoundException;
import com.kirana.shop.model.*;
import com.kirana.shop.repository.*;
import com.kirana.shop.security.AuthorizationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PurchaseService {

    @Autowired
    private PurchaseRepository purchaseRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private AuthorizationService authorizationService;

    public List<Purchase> getAllPurchases() {
        return purchaseRepository.findAllByOrderByPurchaseDateDesc();
    }

    public Purchase getPurchaseById(Long id) {
        return purchaseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase not found with id: " + id));
    }

    public List<Purchase> getPurchasesByCustomerId(Long customerId) {
        return purchaseRepository.findByCustomerIdOrderByPurchaseDateDesc(customerId);
    }

    @Transactional
    public Purchase createPurchase(PurchaseRequest request) {
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + request.getCustomerId()));

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new BadRequestException("Purchase must contain at least one product item");
        }

        if (request.getPaidAmount() == null || request.getPaidAmount().compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Paid amount cannot be negative");
        }

        Purchase purchase = new Purchase();
        purchase.setBillNumber("BILL-" + System.currentTimeMillis() + "-" + (int)(Math.random() * 900 + 100));
        purchase.setCustomer(customer);
        purchase.setPurchaseDate(LocalDateTime.now());
        purchase.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "Cash");
        purchase.setNotes(request.getNotes());

        BigDecimal calculatedTotal = BigDecimal.ZERO;
        java.util.List<PurchaseItem> pendingItems = new java.util.ArrayList<>();

        for (PurchaseItemRequest itemReq : request.getItems()) {
            if (itemReq.getQuantity() == null || itemReq.getQuantity() <= 0) {
                throw new BadRequestException("Item quantity must be greater than zero");
            }

            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + itemReq.getProductId()));

            // Stock check
            if (product.getQuantity() < itemReq.getQuantity()) {
                throw new InsufficientStockException("Insufficient stock for product '" + product.getName() +
                        "'. Available: " + product.getQuantity() + ", Requested: " + itemReq.getQuantity());
            }

            // Deduct stock
            product.setQuantity(product.getQuantity() - itemReq.getQuantity());
            productRepository.save(product);

            // Check if stock is now low stock and trigger notification
            if (product.getQuantity() <= product.getMinimumStock()) {
                Notification lowStockNotice = new Notification(
                        null,
                        "LOW STOCK Alert: " + product.getName(),
                        "Stock for '" + product.getName() + "' is at " + product.getQuantity() +
                                " " + product.getUnit() + " (Minimum threshold: " + product.getMinimumStock() + "). Please restock soon.",
                        "LOW_STOCK"
                );
                notificationRepository.save(lowStockNotice);
            }

            boolean isAdmin = authorizationService.isAdmin();
            if (isAdmin && itemReq.getUnitPrice() != null && itemReq.getUnitPrice().compareTo(BigDecimal.ZERO) < 0) {
                throw new BadRequestException("Unit price cannot be negative");
            }

            // Customers must always be billed at the authoritative catalog price
            BigDecimal unitPrice = isAdmin && itemReq.getUnitPrice() != null && itemReq.getUnitPrice().compareTo(BigDecimal.ZERO) > 0
                    ? itemReq.getUnitPrice()
                    : product.getPrice();

            BigDecimal itemTotal = unitPrice.multiply(BigDecimal.valueOf(itemReq.getQuantity()));
            calculatedTotal = calculatedTotal.add(itemTotal);

            PurchaseItem purchaseItem = new PurchaseItem(
                    null,
                    product,
                    product.getName(),
                    itemReq.getQuantity(),
                    unitPrice,
                    itemTotal
            );
            pendingItems.add(purchaseItem);
        }

        purchase.setTotalAmount(calculatedTotal);
        // Self-service customer orders remain unpaid (credit/pending confirmation) until recorded by an admin
        BigDecimal paidAmount = authorizationService.isAdmin() ? request.getPaidAmount() : BigDecimal.ZERO;
        if (paidAmount.compareTo(calculatedTotal) > 0) {
            throw new BadRequestException("Paid amount cannot exceed total bill amount");
        }
        purchase.setPaidAmount(paidAmount);

        // Remaining credit calculation: Total - Paid
        BigDecimal remainingCredit = calculatedTotal.subtract(paidAmount);
        purchase.setRemainingCredit(remainingCredit);

        Purchase savedPurchase = purchaseRepository.saveAndFlush(purchase);
        for (PurchaseItem item : pendingItems) {
            savedPurchase.addItem(item);
        }
        savedPurchase = purchaseRepository.save(savedPurchase);

        // Update customer statistics:
        // Total purchases increases by purchase total
        // Total paid increases by paid amount
        // Outstanding credit increases by remaining credit
        customer.setTotalPurchases(customer.getTotalPurchases().add(calculatedTotal));
        customer.setTotalPaid(customer.getTotalPaid().add(paidAmount));
        customer.setOutstandingCredit(customer.getOutstandingCredit().add(remainingCredit));
        customerRepository.save(customer);

        // Notifications
        if (remainingCredit.compareTo(BigDecimal.ZERO) > 0) {
            Notification creditNotice = new Notification(
                    customer,
                    "Credit Balance Notice",
                    "Purchase of ₹" + calculatedTotal + " recorded (Bill #" + savedPurchase.getBillNumber() +
                            "). Paid: ₹" + paidAmount + ". Added to credit: ₹" + remainingCredit +
                            ". Current total outstanding balance: ₹" + customer.getOutstandingCredit() + ".",
                    "CREDIT_DUE"
            );
            notificationRepository.save(creditNotice);
        } else {
            Notification purchaseNotice = new Notification(
                    customer,
                    "Purchase Successful",
                    "Your purchase of ₹" + calculatedTotal + " (Bill #" + savedPurchase.getBillNumber() +
                            ") has been completed and fully paid. Thank you for shopping with us!",
                    "PURCHASE"
            );
            notificationRepository.save(purchaseNotice);
        }

        return savedPurchase;
    }
}
