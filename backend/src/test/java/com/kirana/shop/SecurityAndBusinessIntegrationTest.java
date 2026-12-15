package com.kirana.shop;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kirana.shop.model.Customer;
import com.kirana.shop.model.Notification;
import com.kirana.shop.model.Product;
import com.kirana.shop.model.User;
import com.kirana.shop.repository.CustomerRepository;
import com.kirana.shop.repository.NotificationReadRepository;
import com.kirana.shop.repository.NotificationRepository;
import com.kirana.shop.repository.PaymentRepository;
import com.kirana.shop.repository.ProductRepository;
import com.kirana.shop.repository.PurchaseRepository;
import com.kirana.shop.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityAndBusinessIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private NotificationReadRepository notificationReadRepository;

    @Autowired
    private PurchaseRepository purchaseRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private String adminToken;
    private String custAToken;
    private String custBToken;
    private Customer custA;
    private Customer custB;
    private Product rice;

    @BeforeEach
    void setup() throws Exception {
        notificationReadRepository.deleteAll();
        notificationRepository.deleteAll();
        paymentRepository.deleteAll();
        purchaseRepository.deleteAll();
        customerRepository.deleteAll();
        productRepository.deleteAll();
        userRepository.deleteAll();

        User admin = new User("admin", passwordEncoder.encode("admin123"), "ROLE_ADMIN", "Admin", "admin@test.com", "9000000001");
        userRepository.save(admin);

        User userA = new User("alice", passwordEncoder.encode("alice123"), "ROLE_CUSTOMER", "Alice", "alice@test.com", "9000000002");
        userRepository.save(userA);
        custA = new Customer("Alice", "9000000002", "alice@test.com", "Street 1");
        custA.setUser(userA);
        custA = customerRepository.save(custA);

        User userB = new User("bob", passwordEncoder.encode("bob123"), "ROLE_CUSTOMER", "Bob", "bob@test.com", "9000000003");
        userRepository.save(userB);
        custB = new Customer("Bob", "9000000003", "bob@test.com", "Street 2");
        custB.setUser(userB);
        custB = customerRepository.save(custB);

        rice = productRepository.save(new Product("Rice", "Grains", new BigDecimal("100.00"), 10, 2, "kg", "111", "Test"));

        adminToken = loginAndGetToken("admin", "admin123");
        custAToken = loginAndGetToken("alice", "alice123");
        custBToken = loginAndGetToken("bob", "bob123");
    }

    private String loginAndGetToken(String username, String password) throws Exception {
        String body = "{\"username\":\"" + username + "\",\"password\":\"" + password + "\"}";
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode node = objectMapper.readTree(result.getResponse().getContentAsString());
        return node.get("token").asText();
    }

    @Test
    void registerIgnoresAdminRoleAndBlocksPhoneTakeover() throws Exception {
        String escalationPayload = """
                {
                  "username": "mallory",
                  "password": "password123",
                  "fullName": "Mallory",
                  "email": "mallory@test.com",
                  "phone": "9998887776",
                  "role": "ROLE_ADMIN"
                }
                """;
        MvcResult res = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(escalationPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("ROLE_CUSTOMER"))
                .andReturn();

        String malloryToken = objectMapper.readTree(res.getResponse().getContentAsString()).get("token").asText();
        mockMvc.perform(get("/api/dashboard/admin")
                        .header("Authorization", "Bearer " + malloryToken))
                .andExpect(status().isForbidden());

        // Phone takeover attempt must fail
        String phoneTakeoverPayload = """
                {
                  "username": "thief",
                  "password": "password123",
                  "fullName": "Thief",
                  "email": "thief@test.com",
                  "phone": "9000000002"
                }
                """;
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(phoneTakeoverPayload))
                .andExpect(status().isBadRequest());
    }

    @Test
    void loginReturns401ForBothUnknownUserAndWrongPassword() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"nobody\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void usersEndpointDoesNotExposePasswordHash() throws Exception {
        mockMvc.perform(get("/api/users")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].password").doesNotExist());
    }

    @Test
    void idorCrossCustomerAccessIsBlocked() throws Exception {
        mockMvc.perform(get("/api/customers/" + custB.getId())
                        .header("Authorization", "Bearer " + custAToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/dashboard/customer/" + custB.getId())
                        .header("Authorization", "Bearer " + custAToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/purchases/customer/" + custB.getId())
                        .header("Authorization", "Bearer " + custAToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/payments/customer/" + custB.getId())
                        .header("Authorization", "Bearer " + custAToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/notifications/customer/" + custB.getId())
                        .header("Authorization", "Bearer " + custAToken))
                .andExpect(status().isForbidden());

        // Self-access works
        mockMvc.perform(get("/api/dashboard/customer/" + custA.getId())
                        .header("Authorization", "Bearer " + custAToken))
                .andExpect(status().isOk());
    }

    @Test
    void corsRejectsUntrustedOriginAndAllowsConfiguredOrigin() throws Exception {
        mockMvc.perform(options("/api/products")
                        .header("Origin", "https://evil-attacker.example")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));

        mockMvc.perform(options("/api/products")
                        .header("Origin", "http://localhost:3000")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"));
    }

    @Test
    void notificationsAdminMarkAllWorksAndBroadcastReadStateIsIsolated() throws Exception {
        Notification lowStock = notificationRepository.save(new Notification(null, "Low Stock", "Internal", "LOW_STOCK"));
        Notification broadcast = notificationRepository.save(new Notification(null, "Weekend Sale", "10% off", "GENERAL"));

        // Customer must NOT see LOW_STOCK
        mockMvc.perform(get("/api/notifications/customer/" + custA.getId())
                        .header("Authorization", "Bearer " + custAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", not(hasItem(lowStock.getId().intValue()))))
                .andExpect(jsonPath("$[0].id").value(broadcast.getId()))
                .andExpect(jsonPath("$[0].isRead").value(false));

        // Customer A marks broadcast as read -> Bob still sees unread
        mockMvc.perform(put("/api/notifications/" + broadcast.getId() + "/read")
                        .header("Authorization", "Bearer " + custAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isRead").value(true));

        mockMvc.perform(get("/api/notifications/customer/" + custB.getId())
                        .header("Authorization", "Bearer " + custBToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].isRead").value(false));

        // Customer cannot mark LOW_STOCK as read
        mockMvc.perform(put("/api/notifications/" + lowStock.getId() + "/read")
                        .header("Authorization", "Bearer " + custAToken))
                .andExpect(status().isForbidden());

        // Admin Mark All Read succeeds with 200 OK
        mockMvc.perform(put("/api/notifications/read-all")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void purchaseAndPaymentValidateOverpaymentAndMaintainConsistentLedger() throws Exception {
        // Overpayment on purchase rejected
        String overpayPurchase = String.format("""
                {
                  "customerId": %d,
                  "items": [{"productId": %d, "quantity": 2}],
                  "paidAmount": 500.00,
                  "paymentMethod": "Cash"
                }
                """, custA.getId(), rice.getId());
        mockMvc.perform(post("/api/purchases")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(overpayPurchase))
                .andExpect(status().isBadRequest());

        // Valid partial-credit purchase: total 200, paid 50, credit 150
        String validPurchase = String.format("""
                {
                  "customerId": %d,
                  "items": [{"productId": %d, "quantity": 2}],
                  "paidAmount": 50.00,
                  "paymentMethod": "Cash"
                }
                """, custA.getId(), rice.getId());
        mockMvc.perform(post("/api/purchases")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validPurchase))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalAmount").value(200.0))
                .andExpect(jsonPath("$.remainingCredit").value(150.0));

        // Payment exceeding credit (200 > 150) rejected
        String overpayCredit = String.format("""
                {
                  "customerId": %d,
                  "amount": 200.00,
                  "paymentMethod": "UPI"
                }
                """, custA.getId());
        mockMvc.perform(post("/api/payments")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(overpayCredit))
                .andExpect(status().isBadRequest());

        // Valid payment of 150 clears debt
        String settleCredit = String.format("""
                {
                  "customerId": %d,
                  "amount": 150.00,
                  "paymentMethod": "UPI"
                }
                """, custA.getId());
        mockMvc.perform(post("/api/payments")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(settleCredit))
                .andExpect(status().isCreated());

        Customer updated = customerRepository.findById(custA.getId()).orElseThrow();
        assertEquals(0, new BigDecimal("200.00").compareTo(updated.getTotalPurchases()));
        assertEquals(0, new BigDecimal("200.00").compareTo(updated.getTotalPaid()));
        assertEquals(0, BigDecimal.ZERO.compareTo(updated.getOutstandingCredit()));
    }

    @Test
    void actuatorHealthEndpointIsAccessible() throws Exception {
        mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void publicStorefrontProductsAccessibleWhileLowStockProtected() throws Exception {
        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Rice"));

        mockMvc.perform(get("/api/products/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]").value("Grains"));

        mockMvc.perform(get("/api/products/" + rice.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Rice"));

        mockMvc.perform(get("/api/products/low-stock"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/products/low-stock")
                        .header("Authorization", "Bearer " + custAToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void customerSelfCheckoutEnforcesCatalogPriceAndUnpaidStatusAndBlocksIdor() throws Exception {
        // Tampered unitPrice (1.00) and claimed paidAmount (200.00) must both be ignored for customer checkout
        String customerOrder = String.format("""
                {
                  "customerId": %d,
                  "items": [{"productId": %d, "quantity": 2, "unitPrice": 1.00}],
                  "paidAmount": 200.00,
                  "paymentMethod": "Cash",
                  "notes": "Deliver to front door"
                }
                """, custA.getId(), rice.getId());

        mockMvc.perform(post("/api/purchases")
                        .header("Authorization", "Bearer " + custAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(customerOrder))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalAmount").value(200.0))
                .andExpect(jsonPath("$.paidAmount").value(0.0))
                .andExpect(jsonPath("$.remainingCredit").value(200.0));

        // Cross-customer order placement blocked
        String crossOrder = String.format("""
                {
                  "customerId": %d,
                  "items": [{"productId": %d, "quantity": 1}],
                  "paidAmount": 0.00,
                  "paymentMethod": "Cash"
                }
                """, custB.getId(), rice.getId());

        mockMvc.perform(post("/api/purchases")
                        .header("Authorization", "Bearer " + custAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(crossOrder))
                .andExpect(status().isForbidden());
    }

    @Test
    void customerCanUpdateOwnProfileAndAddress() throws Exception {
        String payload = """
                {
                  "fullName": "Alice Updated",
                  "email": "alice@test.com",
                  "phone": "9000000002",
                  "address": "42 Green Park Avenue"
                }
                """;
        mockMvc.perform(put("/api/users/profile")
                        .header("Authorization", "Bearer " + custAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Alice Updated"))
                .andExpect(jsonPath("$.address").value("42 Green Park Avenue"));
    }
}
