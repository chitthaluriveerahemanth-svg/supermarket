package com.kirana.shop.controller;

import com.kirana.shop.dto.PurchaseRequest;
import com.kirana.shop.model.Purchase;
import com.kirana.shop.service.PurchaseService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/purchases")
public class PurchaseController {

    @Autowired
    private PurchaseService purchaseService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Purchase>> getAllPurchases() {
        return ResponseEntity.ok(purchaseService.getAllPurchases());
    }

    @GetMapping("/{id}")
    @PreAuthorize("@authz.canAccessPurchase(#id)")
    public ResponseEntity<Purchase> getPurchaseById(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseService.getPurchaseById(id));
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("@authz.canAccessCustomer(#customerId)")
    public ResponseEntity<List<Purchase>> getPurchasesByCustomerId(@PathVariable Long customerId) {
        return ResponseEntity.ok(purchaseService.getPurchasesByCustomerId(customerId));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or @authz.canAccessCustomer(#request.customerId)")
    public ResponseEntity<Purchase> createPurchase(@Valid @RequestBody PurchaseRequest request) {
        Purchase purchase = purchaseService.createPurchase(request);
        return new ResponseEntity<>(purchase, HttpStatus.CREATED);
    }
}
