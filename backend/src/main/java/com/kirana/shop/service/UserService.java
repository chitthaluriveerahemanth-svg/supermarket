package com.kirana.shop.service;

import com.kirana.shop.exception.ResourceNotFoundException;
import com.kirana.shop.model.Customer;
import com.kirana.shop.model.User;
import com.kirana.shop.repository.CustomerRepository;
import com.kirana.shop.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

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
}
