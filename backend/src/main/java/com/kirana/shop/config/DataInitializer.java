package com.kirana.shop.config;

import com.kirana.shop.model.*;
import com.kirana.shop.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Component
@Profile({"dev", "render"})
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private PurchaseRepository purchaseRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        logger.info("Checking and initializing default shop data...");

        // 1. Initialize Users & Admin if not present
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User(
                    "admin",
                    passwordEncoder.encode("admin123"),
                    "ROLE_ADMIN",
                    "Kirana Shop Admin",
                    "admin@kiranashop.com",
                    "9876543210"
            );
            userRepository.save(admin);
            logger.info("Created default admin user: admin / admin123");
        }

        // 2. Initialize Products if empty
        if (productRepository.count() == 0) {
            List<Product> products = Arrays.asList(
                    new Product("Basmati Rice (Premium)", "Grains & Rice", new BigDecimal("95.00"), 85, 20, "kg", "890103000001", "Long grain aromatic basmati rice"),
                    new Product("Sunflower Cooking Oil (1L)", "Oils & Ghee", new BigDecimal("150.00"), 42, 15, "liter", "890103000002", "Refined healthy cooking sunflower oil"),
                    new Product("Refined Sugar", "Spices & Staples", new BigDecimal("45.00"), 120, 25, "kg", "890103000003", "Pure white crystalline sulfur-free sugar"),
                    new Product("Toor Dal (Pigeon Pea)", "Pulses & Dals", new BigDecimal("140.00"), 60, 15, "kg", "890103000004", "High protein unpolished toor dal"),
                    new Product("Aashirvaad Whole Wheat Atta", "Flours & Grains", new BigDecimal("52.00"), 110, 30, "kg", "890103000005", "100% pure whole wheat stone ground flour"),
                    new Product("Tata Salt (Iodized)", "Spices & Staples", new BigDecimal("28.00"), 8, 20, "kg", "890103000006", "Vacuum evaporated iodized salt (LOW STOCK)"),
                    new Product("Amul Butter (500g)", "Dairy", new BigDecimal("275.00"), 5, 10, "packet", "890103000007", "Pasteurized table butter from fresh cream (LOW STOCK)"),
                    new Product("Red Label Tea (500g)", "Beverages", new BigDecimal("260.00"), 35, 10, "packet", "890103000008", "Rich blend black tea with natural taste"),
                    new Product("Turmeric Powder (Haldi 200g)", "Spices & Staples", new BigDecimal("65.00"), 50, 15, "packet", "890103000009", "Pure ground golden turmeric"),
                    new Product("Dettol Bathing Soap (Pack of 3)", "Personal Care", new BigDecimal("145.00"), 25, 10, "pack", "890103000010", "Antiseptic protection soap bars")
            );
            productRepository.saveAll(products);
            logger.info("Created {} sample products", products.size());
        }

        // 3. Initialize Customers & their User logins if empty
        if (customerRepository.count() == 0) {
            // Customer 1: Ravi Sharma
            User userRavi = userRepository.save(new User("ravi", passwordEncoder.encode("ravi123"), "ROLE_CUSTOMER", "Ravi Sharma", "ravi.sharma@example.com", "9876543211"));

            Customer ravi = new Customer("Ravi Sharma", "9876543211", "ravi.sharma@example.com", "12/A, Gandhi Road, Ward 4");
            ravi.setUser(userRavi);
            ravi.setTotalPurchases(new BigDecimal("5000.00"));
            ravi.setTotalPaid(new BigDecimal("3500.00"));
            ravi.setOutstandingCredit(new BigDecimal("1500.00"));
            ravi = customerRepository.save(ravi);

            // Customer 2: Priya Patel
            User userPriya = userRepository.save(new User("priya", passwordEncoder.encode("priya123"), "ROLE_CUSTOMER", "Priya Patel", "priya.patel@example.com", "9876543212"));

            Customer priya = new Customer("Priya Patel", "9876543212", "priya.patel@example.com", "45, Patel Society, Sector 2");
            priya.setUser(userPriya);
            priya.setTotalPurchases(new BigDecimal("3200.00"));
            priya.setTotalPaid(new BigDecimal("3200.00"));
            priya.setOutstandingCredit(BigDecimal.ZERO);
            priya = customerRepository.save(priya);

            // Customer 3: Amit Verma
            User userAmit = userRepository.save(new User("amit", passwordEncoder.encode("amit123"), "ROLE_CUSTOMER", "Amit Verma", "amit.verma@example.com", "9876543213"));

            Customer amit = new Customer("Amit Verma", "9876543213", "amit.verma@example.com", "78, Station Road, Near Post Office");
            amit.setUser(userAmit);
            amit.setTotalPurchases(new BigDecimal("4600.00"));
            amit.setTotalPaid(new BigDecimal("3000.00"));
            amit.setOutstandingCredit(new BigDecimal("1600.00"));
            amit = customerRepository.save(amit);

            // Customer 4: Sunita Devi (walk-in customer without user login)
            Customer sunita = new Customer("Sunita Devi", "9876543214", "sunita.devi@example.com", "15, Market Lane, Opposite Temple");
            sunita.setTotalPurchases(new BigDecimal("1800.00"));
            sunita.setTotalPaid(new BigDecimal("1000.00"));
            sunita.setOutstandingCredit(new BigDecimal("800.00"));
            sunita = customerRepository.save(sunita);

            logger.info("Created 4 sample customers with accounts");

            // 4. Sample Purchases
            List<Product> allProducts = productRepository.findAll();
            if (allProducts.size() >= 8) {
                // Ravi Purchase 1
                saveSamplePurchase(
                        "BILL-" + System.currentTimeMillis() + "-01",
                        ravi,
                        LocalDateTime.now().minusDays(5),
                        "UPI",
                        "Monthly grocery items",
                        new BigDecimal("1000.00"),
                        Arrays.asList(
                                new PurchaseItem(null, allProducts.get(0), allProducts.get(0).getName(), 10, allProducts.get(0).getPrice(), allProducts.get(0).getPrice().multiply(BigDecimal.valueOf(10))),
                                new PurchaseItem(null, allProducts.get(1), allProducts.get(1).getName(), 5, allProducts.get(1).getPrice(), allProducts.get(1).getPrice().multiply(BigDecimal.valueOf(5))),
                                new PurchaseItem(null, allProducts.get(2), allProducts.get(2).getName(), 4, allProducts.get(2).getPrice(), allProducts.get(2).getPrice().multiply(BigDecimal.valueOf(4)))
                        )
                );

                // Ravi Purchase 2
                saveSamplePurchase(
                        "BILL-" + System.currentTimeMillis() + "-02",
                        ravi,
                        LocalDateTime.now().minusDays(2),
                        "Cash",
                        "Atta and Dal restock",
                        new BigDecimal("2000.00"),
                        Arrays.asList(
                                new PurchaseItem(null, allProducts.get(4), allProducts.get(4).getName(), 30, allProducts.get(4).getPrice(), allProducts.get(4).getPrice().multiply(BigDecimal.valueOf(30))),
                                new PurchaseItem(null, allProducts.get(3), allProducts.get(3).getName(), 10, allProducts.get(3).getPrice(), allProducts.get(3).getPrice().multiply(BigDecimal.valueOf(10)))
                        )
                );

                // Priya Purchase
                BigDecimal priyaTotal = allProducts.get(0).getPrice().multiply(BigDecimal.valueOf(20))
                        .add(allProducts.get(7).getPrice().multiply(BigDecimal.valueOf(5)));
                saveSamplePurchase(
                        "BILL-" + System.currentTimeMillis() + "-03",
                        priya,
                        LocalDateTime.now().minusDays(3),
                        "UPI",
                        "Payment in full on purchase",
                        priyaTotal,
                        Arrays.asList(
                                new PurchaseItem(null, allProducts.get(0), allProducts.get(0).getName(), 20, allProducts.get(0).getPrice(), allProducts.get(0).getPrice().multiply(BigDecimal.valueOf(20))),
                                new PurchaseItem(null, allProducts.get(7), allProducts.get(7).getName(), 5, allProducts.get(7).getPrice(), allProducts.get(7).getPrice().multiply(BigDecimal.valueOf(5)))
                        )
                );
            }

            // 5. Sample Payments
            Payment pay1 = new Payment("PAY-" + System.currentTimeMillis() + "-01", ravi, new BigDecimal("500.00"), "UPI", "Partial clearance of outstanding credit");
            pay1.setPaymentDate(LocalDateTime.now().minusDays(1));
            paymentRepository.save(pay1);

            Payment pay2 = new Payment("PAY-" + System.currentTimeMillis() + "-02", amit, new BigDecimal("1000.00"), "Bank Transfer", "Account settlement part payment");
            pay2.setPaymentDate(LocalDateTime.now().minusHours(8));
            paymentRepository.save(pay2);

            // 6. Sample Notifications
            notificationRepository.save(new Notification(ravi, "Welcome to Kirana Shop", "Welcome Ravi Sharma! You can track your grocery bills and credit balance here anytime.", "GENERAL"));
            notificationRepository.save(new Notification(ravi, "Payment Received", "Your payment of ₹500 has been received via UPI. Thank you!", "PAYMENT_RECEIVED"));
            notificationRepository.save(new Notification(ravi, "Outstanding Balance Notice", "Your remaining credit balance is ₹1500. Please make the payment at your convenience.", "CREDIT_DUE"));
            notificationRepository.save(new Notification(amit, "Payment Received", "Your payment of ₹1000 has been received via Bank Transfer. Current balance is ₹1600.", "PAYMENT_RECEIVED"));
            notificationRepository.save(new Notification(null, "Low Stock Alert: Tata Salt", "Product 'Tata Salt (Iodized)' has fallen below minimum stock threshold (8 remaining).", "LOW_STOCK"));
            notificationRepository.save(new Notification(null, "Low Stock Alert: Amul Butter", "Product 'Amul Butter (500g)' has fallen below minimum stock threshold (5 remaining).", "LOW_STOCK"));

            logger.info("Initialized sample purchases, payments, and notifications successfully.");
        }
    }

    private void saveSamplePurchase(
            String billNumber,
            Customer customer,
            LocalDateTime purchaseDate,
            String paymentMethod,
            String notes,
            BigDecimal paidAmount,
            List<PurchaseItem> items) {
        BigDecimal total = items.stream()
                .map(PurchaseItem::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Purchase purchase = new Purchase();
        purchase.setBillNumber(billNumber);
        purchase.setCustomer(customer);
        purchase.setPurchaseDate(purchaseDate);
        purchase.setPaymentMethod(paymentMethod);
        purchase.setNotes(notes);
        purchase.setTotalAmount(total);
        purchase.setPaidAmount(paidAmount);
        purchase.setRemainingCredit(total.subtract(paidAmount));

        Purchase saved = purchaseRepository.saveAndFlush(purchase);
        for (PurchaseItem item : items) {
            saved.addItem(item);
        }
        purchaseRepository.save(saved);
    }
}
