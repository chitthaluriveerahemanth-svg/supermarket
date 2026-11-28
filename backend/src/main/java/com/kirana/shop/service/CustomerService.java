package com.kirana.shop.service;

import com.kirana.shop.dto.CustomerRequest;
import com.kirana.shop.exception.BadRequestException;
import com.kirana.shop.exception.ResourceNotFoundException;
import com.kirana.shop.model.Customer;
import com.kirana.shop.model.User;
import com.kirana.shop.repository.CustomerRepository;
import com.kirana.shop.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CustomerService {

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));
    }

    public Customer getCustomerByUserId(Long userId) {
        return customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer record not found for user id: " + userId));
    }

    @Transactional
    public Customer createCustomer(CustomerRequest request) {
        if (customerRepository.existsByPhone(request.getPhone())) {
            throw new BadRequestException("A customer with phone number " + request.getPhone() + " already exists");
        }

        Customer customer = new Customer(
                request.getName(),
                request.getPhone(),
                request.getEmail(),
                request.getAddress()
        );

        // If credentials are provided, optionally create a login User for them
        if (request.getUsername() != null && !request.getUsername().isBlank()) {
            if (userRepository.existsByUsername(request.getUsername())) {
                throw new BadRequestException("Username " + request.getUsername() + " is already in use");
            }

            String password = (request.getPassword() != null && !request.getPassword().isBlank())
                    ? request.getPassword()
                    : "customer123";

            User user = new User(
                    request.getUsername(),
                    passwordEncoder.encode(password),
                    "ROLE_CUSTOMER",
                    request.getName(),
                    request.getEmail(),
                    request.getPhone()
            );
            userRepository.save(user);
            customer.setUser(user);
        }

        return customerRepository.save(customer);
    }

    @Transactional
    public Customer updateCustomer(Long id, CustomerRequest request) {
        Customer customer = getCustomerById(id);

        if (!customer.getPhone().equals(request.getPhone()) && customerRepository.existsByPhone(request.getPhone())) {
            throw new BadRequestException("Phone number " + request.getPhone() + " is already used by another customer");
        }

        customer.setName(request.getName());
        customer.setPhone(request.getPhone());
        customer.setEmail(request.getEmail());
        customer.setAddress(request.getAddress());

        if (customer.getUser() != null) {
            User user = customer.getUser();
            user.setFullName(request.getName());
            user.setPhone(request.getPhone());
            user.setEmail(request.getEmail());
            if (request.getPassword() != null && !request.getPassword().isBlank()) {
                user.setPassword(passwordEncoder.encode(request.getPassword()));
            }
            userRepository.save(user);
        }

        return customerRepository.save(customer);
    }

    @Transactional
    public void deleteCustomer(Long id) {
        Customer customer = getCustomerById(id);
        if (customer.getOutstandingCredit() != null && customer.getOutstandingCredit().compareTo(BigDecimal.ZERO) > 0) {
            throw new BadRequestException("Cannot delete customer with outstanding credit of ₹" + customer.getOutstandingCredit());
        }
        customerRepository.delete(customer);
    }
}
