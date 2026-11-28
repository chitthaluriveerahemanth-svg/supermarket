package com.kirana.shop.service;

import com.kirana.shop.dto.AuthRequest;
import com.kirana.shop.dto.AuthResponse;
import com.kirana.shop.dto.RegisterRequest;
import com.kirana.shop.exception.BadRequestException;
import com.kirana.shop.model.Customer;
import com.kirana.shop.model.User;
import com.kirana.shop.repository.CustomerRepository;
import com.kirana.shop.repository.UserRepository;
import com.kirana.shop.security.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;

    public AuthResponse login(AuthRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new BadCredentialsException("Invalid username or password"));

        String jwt = jwtUtils.generateJwtToken(authentication, user.getRole());

        Long customerId = null;
        if ("ROLE_CUSTOMER".equals(user.getRole())) {
            customerId = customerRepository.findByUserId(user.getId())
                    .map(Customer::getId)
                    .orElse(null);
        }

        return new AuthResponse(
                jwt,
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                user.getRole(),
                customerId
        );
    }

    @Transactional
    public AuthResponse register(RegisterRequest registerRequest) {
        if (userRepository.existsByUsername(registerRequest.getUsername())) {
            throw new BadRequestException("Username is already taken");
        }

        if (registerRequest.getEmail() != null && !registerRequest.getEmail().isBlank()
                && userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new BadRequestException("Email is already in use");
        }

        if (customerRepository.existsByPhone(registerRequest.getPhone())) {
            throw new BadRequestException("Phone number is already registered");
        }

        // Public self-registration always creates ROLE_CUSTOMER regardless of client input
        final String role = "ROLE_CUSTOMER";

        User user = new User(
                registerRequest.getUsername(),
                passwordEncoder.encode(registerRequest.getPassword()),
                role,
                registerRequest.getFullName(),
                registerRequest.getEmail(),
                registerRequest.getPhone()
        );
        userRepository.save(user);

        Customer customer = new Customer(
                registerRequest.getFullName(),
                registerRequest.getPhone(),
                registerRequest.getEmail(),
                ""
        );
        customer.setUser(user);
        customerRepository.save(customer);

        String jwt = jwtUtils.generateTokenFromUsername(user.getUsername(), user.getRole());

        return new AuthResponse(
                jwt,
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                user.getRole(),
                customer.getId()
        );
    }
}
