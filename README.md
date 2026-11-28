# 🛒 KIRANA SHOP / SUPER MARKET MANAGEMENT SYSTEM

A full-stack, enterprise-grade Kirana Shop & Supermarket POS, Inventory, and Khata (Customer Credit) Management System.

Built strictly using:
- **FRONTEND:** React.js (React 18, React Router v6, Axios, Lucide Icons, Modern CSS)
- **BACKEND:** Java 17 + Spring Boot 3.2.5 (Spring Web, Spring Data JPA, Spring Security, JWT, Maven)
- **DATABASE:** MySQL 8.0+

---

## 🌟 Project Purpose & Core Modules

This application is designed specifically for grocery stores, supermarkets, and Indian Kirana shops to manage:

1. **Customers:** Customer records, contact details, balance history, and linked customer login accounts.
2. **Products & Inventory:** Unit pricing, current stock quantities, units (kg, liter, packet, piece), minimum stock thresholds, and automatic **LOW STOCK** warnings.
3. **Purchases & POS Billing:** Multi-item purchase bills, instant stock deduction, payment collection, and automatic calculation of remaining debt.
4. **Customer Credit (Khata) System:** Real-time ledger tracking every purchase on credit and partial repayments.
5. **Payment Settlement:** Recording payments (Cash, UPI, Card, Bank Transfer) with instant balance reduction.
6. **Notification System:** Automatic alerts for payments received, credit due notices, and low-stock alerts.
7. **Role-Based Authentication:** Spring Security + JWT authentication for `ROLE_ADMIN` and `ROLE_CUSTOMER`.
8. **Dashboards:** Dedicated, responsive Admin and Customer Dashboards.

---

## 👥 Default Demo Credentials

| Role | Username | Password | Full Name | Phone | Credit Balance |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Admin / Shop Owner** | `admin` | `admin123` | Shop Admin | 9876543210 | - |
| **Customer** | `ravi` | `ravi123` | Ravi Sharma | 9876543211 | ₹1,500.00 |
| **Customer** | `priya` | `priya123` | Priya Patel | 9876543212 | ₹0.00 (Cleared) |
| **Customer** | `amit` | `amit123` | Amit Verma | 9876543213 | ₹1,600.00 |

*Tip: The Login page also features **1-Click Quick Login** buttons for instant testing!*

---

## 📁 Project Directory Structure

```text
super-market-management/
├── database/
│   ├── schema.sql           # MySQL database tables, constraints, and indexes
│   └── sample-data.sql      # Seed data with realistic grocery inventory and khata records
│
├── backend/
│   ├── pom.xml              # Maven dependencies (Spring Boot, Security, JWT, MySQL)
│   └── src/
│       └── main/
│           ├── java/com/kirana/shop/
│           │   ├── KiranaShopApplication.java
│           │   ├── config/       # SecurityConfig, WebConfig (CORS), DataInitializer
│           │   ├── controller/   # REST Controllers (Auth, Customer, Product, Purchase, etc.)
│           │   ├── dto/          # Requests & Dashboard responses
│           │   ├── exception/    # Custom exceptions & GlobalExceptionHandler
│           │   ├── model/        # JPA Entities (User, Customer, Product, Purchase, etc.)
│           │   ├── repository/   # Spring Data JPA Repositories
│           │   ├── security/     # JWT Provider, AuthFilter, UserDetailsService
│           │   └── service/      # Business logic & transactional operations
│           └── resources/
│               └── application.properties
│
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── components/      # Navbar, Sidebar, Layout, Cards, Table, Modal, ReceiptModal
│       ├── context/         # AuthContext
│       ├── hooks/           # useAuth
│       ├── pages/           # AdminDashboard, CustomerDashboard, Billing, Payments, etc.
│       ├── services/        # Axios API clients for all endpoints
│       ├── styles/          # index.css & App.css (Modern responsive supermarket theme)
│       └── utils/           # Currency & date formatters (₹ en-IN)
│
└── README.md
```

---

## 🚀 Step-by-Step Setup and Execution

### 1. Database Setup (MySQL)

1. Make sure MySQL Server is running on port `3306`.
2. Connect to MySQL using MySQL CLI or MySQL Workbench:
   ```bash
   mysql -u root -p
   ```
3. Run the schema creation script:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
4. (Optional) Run the sample data script:
   ```bash
   mysql -u root -p < database/sample-data.sql
   ```
   *Note: The Spring Boot backend's `DataInitializer` will also automatically check and seed the database if it is empty!*

---

### 2. Backend Setup & Run (Spring Boot)

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Verify MySQL credentials in `src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/kirana_shop?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
   spring.datasource.username=root
   spring.datasource.password=Hemanth@123
   ```
   *(You can also pass environment variables `MYSQL_USER` and `MYSQL_PASSWORD` without editing the file)*
3. Build the project using Maven:
   ```bash
   mvn clean package -DskipTests
   ```
4. Run the Spring Boot application:
   ```bash
   java -jar target/kirana-shop-backend-1.0.0.jar
   ```
   *Backend will start on: `http://localhost:8080`*

---

### 3. Frontend Setup & Run (React.js)

1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies (if not already installed):
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   *Frontend will run on: `http://localhost:3000`*

---

## 📡 REST API Reference

### 🔐 Authentication (`/api/auth`)
- `POST /api/auth/login`: Authenticate with username/email and password, returns JWT token and role.
- `POST /api/auth/register`: Register new customer user account.
- `GET /api/auth/me`: Get current logged-in user details.

### 👤 Customers (`/api/customers`)
- `GET /api/customers`: Retrieve all customers with credit balance (Admin).
- `GET /api/customers/{id}`: Get single customer details.
- `POST /api/customers`: Register new customer with optional portal login.
- `PUT /api/customers/{id}`: Update customer profile & phone.
- `DELETE /api/customers/{id}`: Delete customer (prevented if debt > 0).

### 📦 Products & Stock (`/api/products`)
- `GET /api/products`: Retrieve all products catalog.
- `GET /api/products/{id}`: Get product by ID.
- `GET /api/products/search?query=...`: Search by name, category, or barcode.
- `GET /api/products/low-stock`: Get all products where `quantity <= minimumStock`.
- `GET /api/products/categories`: Get distinct product categories.
- `POST /api/products`: Add new product with price and initial stock.
- `PUT /api/products/{id}`: Update product information and stock.
- `DELETE /api/products/{id}`: Delete product.

### 🛒 Purchases & Billing (`/api/purchases`)
- `GET /api/purchases`: Get all sales and billing history (Admin).
- `GET /api/purchases/{id}`: Get purchase bill details with itemized list.
- `GET /api/purchases/customer/{customerId}`: Get purchase history for a specific customer.
- `POST /api/purchases`: Record multi-item purchase, auto-deduct stock, calculate credit due, and update customer balance.

### 💳 Payments (`/api/payments`)
- `GET /api/payments`: Get all payment transaction logs.
- `POST /api/payments`: Record repayment (Cash/UPI/Card/Bank Transfer), auto-reduce customer debt, and send notification.
- `GET /api/payments/customer/{customerId}`: Get payments for a specific customer.

### 📢 Notifications (`/api/notifications`)
- `GET /api/notifications`: Get all store notifications (Admin).
- `GET /api/notifications/customer/{customerId}`: Get notifications for customer.
- `POST /api/notifications`: Admin broadcast or targeted notice.
- `PUT /api/notifications/{id}/read`: Mark notification as read.
- `PUT /api/notifications/customer/{customerId}/read-all`: Mark all read.

### 📊 Dashboards (`/api/dashboard`)
- `GET /api/dashboard/admin`: Comprehensive KPIs, sales trend, payments breakdown, debtors list, and low-stock list.
- `GET /api/dashboard/customer/{customerId}`: Customer summary (Total Purchases, Total Paid, Remaining Credit, recent bills, payments, notifications).

---

## 💡 Customer Credit & Stock Calculation Example

Whenever a purchase is recorded:
1. Product Stock Deduction:
   $$\text{New Stock} = \text{Old Stock} - \text{Quantity Purchased}$$
   *(If New Stock $\le$ Minimum Stock, system triggers a `LOW_STOCK` notification)*
2. Remaining Credit Calculation:
   $$\text{Remaining Credit} = \max(0, \text{Total Bill} - \text{Paid Amount})$$
3. Customer Balance Update:
   $$\text{Customer Outstanding Debt} = \text{Previous Debt} + \text{Remaining Credit}$$

Whenever a repayment is made:
1. Amount Paid:
   $$\text{New Outstanding Debt} = \max(0, \text{Previous Debt} - \text{Payment Amount})$$
2. Notification:
   *System automatically generates an in-app notification confirming receipt of payment.*
