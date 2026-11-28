-- ========================================================
-- KIRANA SHOP / SUPER MARKET MANAGEMENT SYSTEM
-- Sample Data: kirana_shop
-- ========================================================

USE kirana_shop;

-- Passwords below are BCrypt hashes:
-- 'admin123' -> $2a$10$7Q1/vjU3gA4x.Kz1xP3IfeC4K1x1tL1oG2K7H2X3W4V5Y6Z7A8B9C
-- For safety, the Spring Boot DataInitializer also checks and seeds these on startup.

-- 1. USERS (Admin and Customers)
-- Note: BCrypt hash for 'admin123' and 'password123'
INSERT INTO users (id, username, password, role, full_name, email, phone) VALUES
(1, 'admin', '$2a$10$Dow1Vf8jH4p7uF4XqL.bSuYv1jKqV8aO4M8qZ6J3pX2bW1v0K1L2a', 'ROLE_ADMIN', 'Shop Admin', 'admin@kiranashop.com', '9876543210'),
(2, 'ravi', '$2a$10$Dow1Vf8jH4p7uF4XqL.bSuYv1jKqV8aO4M8qZ6J3pX2bW1v0K1L2a', 'ROLE_CUSTOMER', 'Ravi Sharma', 'ravi.sharma@example.com', '9876543211'),
(3, 'priya', '$2a$10$Dow1Vf8jH4p7uF4XqL.bSuYv1jKqV8aO4M8qZ6J3pX2bW1v0K1L2a', 'ROLE_CUSTOMER', 'Priya Patel', 'priya.patel@example.com', '9876543212'),
(4, 'amit', '$2a$10$Dow1Vf8jH4p7uF4XqL.bSuYv1jKqV8aO4M8qZ6J3pX2bW1v0K1L2a', 'ROLE_CUSTOMER', 'Amit Verma', 'amit.verma@example.com', '9876543213');

-- 2. CUSTOMERS
INSERT INTO customers (id, user_id, name, phone, email, address, total_purchases, total_paid, outstanding_credit) VALUES
(1, 2, 'Ravi Sharma', '9876543211', 'ravi.sharma@example.com', '12/A, Gandhi Road, Ward 4', 5000.00, 3500.00, 1500.00),
(2, 3, 'Priya Patel', '9876543212', 'priya.patel@example.com', '45, Patel Society, Sector 2', 3200.00, 3200.00, 0.00),
(3, 4, 'Amit Verma', '9876543213', 'amit.verma@example.com', '78, Station Road, Near Post Office', 4600.00, 3000.00, 1600.00),
(4, NULL, 'Sunita Devi', '9876543214', 'sunita.devi@example.com', '15, Market Lane, Opposite Temple', 1800.00, 1000.00, 800.00);

-- 3. PRODUCTS
INSERT INTO products (id, name, category, price, quantity, minimum_stock, unit, barcode, description) VALUES
(1, 'Basmati Rice (Premium)', 'Grains & Rice', 95.00, 85, 20, 'kg', '890103000001', 'Long grain aromatic basmati rice'),
(2, 'Sunflower Cooking Oil (1L)', 'Oils & Ghee', 150.00, 42, 15, 'liter', '890103000002', 'Refined healthy sunflower oil'),
(3, 'Refined Sugar', 'Spices & Staples', 45.00, 120, 25, 'kg', '890103000003', 'Pure white crystalline sulfur-free sugar'),
(4, 'Toor Dal (Pigeon Pea)', 'Pulses & Dals', 140.00, 60, 15, 'kg', '890103000004', 'High protein unpolished toor dal'),
(5, 'Aashirvaad Whole Wheat Atta', 'Flours & Grains', 52.00, 110, 30, 'kg', '890103000005', '100% pure whole wheat flour'),
(6, 'Tata Salt (Iodized)', 'Spices & Staples', 28.00, 8, 20, 'kg', '890103000006', 'Vacuum evaporated iodized salt (LOW STOCK)'),
(7, 'Amul Butter (500g)', 'Dairy', 275.00, 5, 10, 'packet', '890103000007', 'Pasteurized butter made from fresh cream (LOW STOCK)'),
(8, 'Red Label Tea (500g)', 'Beverages', 260.00, 35, 10, 'packet', '890103000008', 'Rich blend black tea with natural flavonoids'),
(9, 'Turmeric Powder (Haldi 200g)', 'Spices & Staples', 65.00, 50, 15, 'packet', '890103000009', 'Pure ground turmeric powder'),
(10, 'Dettol Bathing Soap (Pack of 3)', 'Personal Care', 145.00, 25, 10, 'pack', '890103000010', 'Antiseptic germ protection bar');

-- 4. PURCHASES
INSERT INTO purchases (id, bill_number, customer_id, total_amount, paid_amount, remaining_credit, payment_method, notes, purchase_date) VALUES
(1, 'BILL-202611-0001', 1, 2000.00, 1000.00, 1000.00, 'UPI', 'Monthly groceries initial bill', '2026-11-01 10:15:00'),
(2, 'BILL-202611-0002', 1, 3000.00, 2000.00, 1000.00, 'Cash', 'Atta, rice and refined oil purchase', '2026-11-05 16:30:00'),
(3, 'BILL-202611-0003', 2, 3200.00, 3200.00, 0.00, 'UPI', 'Paid in full on purchase', '2026-11-08 11:20:00'),
(4, 'BILL-202611-0004', 3, 4600.00, 2000.00, 2600.00, 'Cash', 'Festival provisions on credit', '2026-11-10 18:45:00'),
(5, 'BILL-202611-0005', 4, 1800.00, 1000.00, 800.00, 'Cash', 'Daily essentials', '2026-11-12 14:00:00');

-- 5. PURCHASE ITEMS
INSERT INTO purchase_items (id, purchase_id, product_id, product_name, quantity, unit_price, total_price) VALUES
(1, 1, 1, 'Basmati Rice (Premium)', 10, 95.00, 950.00),
(2, 1, 2, 'Sunflower Cooking Oil (1L)', 5, 150.00, 750.00),
(3, 1, 3, 'Refined Sugar', 4, 45.00, 180.00),
(4, 1, 6, 'Tata Salt (Iodized)', 4, 28.00, 120.00),
(5, 2, 5, 'Aashirvaad Whole Wheat Atta', 30, 52.00, 1560.00),
(6, 2, 4, 'Toor Dal (Pigeon Pea)', 10, 140.00, 1400.00),
(7, 2, 9, 'Turmeric Powder (Haldi 200g)', 1, 40.00, 40.00),
(8, 3, 1, 'Basmati Rice (Premium)', 20, 95.00, 1900.00),
(9, 3, 8, 'Red Label Tea (500g)', 5, 260.00, 1300.00),
(10, 4, 2, 'Sunflower Cooking Oil (1L)', 10, 150.00, 1500.00),
(11, 4, 4, 'Toor Dal (Pigeon Pea)', 15, 140.00, 2100.00),
(12, 4, 7, 'Amul Butter (500g)', 4, 250.00, 1000.00),
(13, 5, 1, 'Basmati Rice (Premium)', 10, 95.00, 950.00),
(14, 5, 3, 'Refined Sugar', 10, 45.00, 450.00),
(15, 5, 8, 'Red Label Tea (500g)', 1, 260.00, 260.00),
(16, 5, 6, 'Tata Salt (Iodized)', 5, 28.00, 140.00);

-- 6. PAYMENTS
INSERT INTO payments (id, payment_number, customer_id, amount, payment_method, notes, payment_date) VALUES
(1, 'PAY-202611-0001', 1, 500.00, 'UPI', 'Partial clearance of outstanding credit', '2026-11-07 14:10:00'),
(2, 'PAY-202611-0002', 3, 1000.00, 'Bank Transfer', 'Account settlement part payment', '2026-11-13 17:00:00');

-- 7. NOTIFICATIONS
INSERT INTO notifications (id, customer_id, title, message, type, is_read, created_at) VALUES
(1, 1, 'Welcome to Kirana Shop', 'Welcome Ravi Sharma! You can view your purchase history and track outstanding credit here.', 'GENERAL', TRUE, '2026-11-01 10:00:00'),
(2, 1, 'Payment Received', 'Your payment of ₹500 has been received via UPI. Thank you!', 'PAYMENT_RECEIVED', FALSE, '2026-11-07 14:10:00'),
(3, 1, 'Outstanding Balance Notice', 'Your current outstanding balance is ₹1500. Please make the payment at your earliest convenience.', 'CREDIT_DUE', FALSE, '2026-11-13 10:00:00'),
(4, 3, 'Payment Received', 'Your payment of ₹1000 has been received via Bank Transfer. Current balance is ₹1600.', 'PAYMENT_RECEIVED', FALSE, '2026-11-13 17:00:00'),
(5, NULL, 'Low Stock Alert', 'Product "Tata Salt (Iodized)" is low in stock (8 remaining, minimum is 20).', 'LOW_STOCK', FALSE, '2026-11-14 09:00:00'),
(6, NULL, 'Low Stock Alert', 'Product "Amul Butter (500g)" is low in stock (5 remaining, minimum is 10).', 'LOW_STOCK', FALSE, '2026-11-14 09:05:00');
