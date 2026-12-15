package com.kirana.shop.service;

import com.kirana.shop.dto.ProfileUpdateRequest;
import com.kirana.shop.exception.BadRequestException;
import com.kirana.shop.exception.ResourceNotFoundException;
import com.kirana.shop.model.Customer;
import com.kirana.shop.model.User;
import com.kirana.shop.repository.CustomerRepository;
import com.kirana.shop.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CustomerRepository customerRepository;

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    public Map<String, Object> getUserProfile(String username) {
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + username));

        Map<String, Object> profile = new HashMap<>();
        profile.put("id", user.getId());
        profile.put("username", user.getUsername());
        profile.put("fullName", user.getFullName());
        profile.put("email", user.getEmail());
        profile.put("phone", user.getPhone());
        profile.put("role", user.getRole());
        profile.put("createdAt", user.getCreatedAt());

        if ("ROLE_CUSTOMER".equals(user.getRole())) {
            customerRepository.findByUserId(user.getId()).ifPresent(c -> {
                profile.put("customerId", c.getId());
                profile.put("address", c.getAddress());
                profile.put("totalPurchases", c.getTotalPurchases());
                profile.put("totalPaid", c.getTotalPaid());
                profile.put("outstandingCredit", c.getOutstandingCredit());
            });
        }

        return profile;
    }

    /**
     * Updates the authenticated user's profile and synchronizes their linked Customer record if present.
     */
    @Transactional
    public Map<String, Object> updateUserProfile(String username, ProfileUpdateRequest request) {
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + username));

        String normalizedEmail = request.getEmail() != null ? request.getEmail().trim() : null;
        if (normalizedEmail != null && normalizedEmail.isEmpty()) {
            normalizedEmail = null;
        }
        if (normalizedEmail != null && !normalizedEmail.equalsIgnoreCase(user.getEmail())) {
            userRepository.findByEmail(normalizedEmail).ifPresent(existing -> {
                if (!existing.getId().equals(user.getId())) {
                    throw new BadRequestException("Email is already in use by another account");
                }
            });
        }

        String normalizedPhone = request.getPhone() != null ? request.getPhone().trim() : null;
        if (normalizedPhone != null && normalizedPhone.isEmpty()) {
            normalizedPhone = null;
        }

        if ("ROLE_CUSTOMER".equals(user.getRole())) {
            Customer customer = customerRepository.findByUserId(user.getId()).orElse(null);
            if (customer != null && normalizedPhone != null && !normalizedPhone.equals(customer.getPhone())) {
                customerRepository.findByPhone(normalizedPhone).ifPresent(existing -> {
                    if (!existing.getId().equals(customer.getId())) {
                        throw new BadRequestException("Phone number is already registered to another customer");
                    }
                });
                customer.setPhone(normalizedPhone);
            }
            if (customer != null) {
                customer.setName(request.getFullName().trim());
                customer.setEmail(normalizedEmail);
                if (request.getAddress() != null) {
                    customer.setAddress(request.getAddress().trim());
                }
                customerRepository.save(customer);
            }
        }

        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        if (normalizedPhone != null) {
            user.setPhone(normalizedPhone);
        }
        userRepository.save(user);

        return getUserProfile(user.getUsername());
    }
}
