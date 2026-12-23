package com.kirana.shop;

import com.kirana.shop.config.DataInitializer;
import com.kirana.shop.repository.CustomerRepository;
import com.kirana.shop.repository.ProductRepository;
import com.kirana.shop.repository.PurchaseRepository;
import com.kirana.shop.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
@ActiveProfiles({"test", "render"})
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:kiranapgtest;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect"
})
class PostgresDataInitializerTest {

    @Autowired
    private DataInitializer dataInitializer;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private PurchaseRepository purchaseRepository;

    @Test
    void dataInitializerSeedsWithoutTransientPropertyError() throws Exception {
        assertTrue(userRepository.existsByUsername("admin"));
        assertTrue(productRepository.count() >= 10);
        assertTrue(customerRepository.count() >= 4);
        assertTrue(purchaseRepository.count() >= 3);
    }
}
