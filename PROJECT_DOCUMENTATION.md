# FINAL YEAR PROJECT DOCUMENTATION
## PROJECT TITLE: ECOMPROFF — Full-Stack Scalable E-Commerce Platform

---

## 1. Abstract
The digital commerce landscape demands scalable, responsive, and secure architectures capable of handling dynamic catalog queries, high-concurrency order placement, and resilient transaction processing. **ECOMPROFF** is a full-stack e-commerce application developed using **React (Vite)** on the frontend, **Python FastAPI** on the backend, and **MySQL** as the relational database. The system eliminates vulnerabilities found in conventional prototypes—such as client-side price tampering, plain-text credential leaks, and unstructured catalog queries—by introducing server-side price recalculation, `bcrypt` password hashing, JWT stateless authorization, atomic database transactions for inventory decrement, and a modular component design system. The application supports an end-to-end shopping workflow including dynamic catalog filtering, real-time live search, interactive cart management, stock-managed checkout, order status tracking, and an administrative control portal.

---

## 2. Problem Statement
Traditional student e-commerce projects and legacy PHP/HTML sites often suffer from:
1. **Security Vulnerabilities:** Passwords stored in plain text, raw SQL concatenation vulnerable to SQL injection, and client-controlled pricing where malicious users can alter order subtotals via browser developer tools.
2. **Hardcoded Catalogs:** Product items embedded directly into static HTML/JS files rather than queried dynamically from relational databases.
3. **Concurrency & Resource Failures:** Sharing single database socket connections across asynchronous requests, leading to `Commands out of sync` crashes.
4. **Lack of Inventory Integrity:** Order placement without atomic inventory reservation, causing over-selling and negative inventory states.

---

## 3. Existing System vs. Proposed System

| Dimension | Existing Legacy System | Proposed ECOMPROFF System |
| :--- | :--- | :--- |
| **Frontend Framework** | Static HTML5/CSS3 files with hardcoded items | React 19 + Vite single-page application |
| **State Management** | Fragmented `localStorage` scripts | Unified Context API (Auth, Cart, Wishlist) |
| **Catalog Source** | Hardcoded cards across 9 category files | Relational MySQL database queried via REST APIs |
| **Password Storage** | Plaintext (`login1.sql`) | Salting + Hashing via `bcrypt` (12 rounds) |
| **Pricing Calculation** | Client sends price; backend trusted it blindly | Backend recalculates trusted unit price from DB |
| **Inventory Control** | No stock verification or decrement | Atomic decrement with transactional rollback |
| **Admin Management** | None | Full Admin Dashboard (Stats, Products, Orders) |

---

## 4. System Architecture

```mermaid
graph TD
    User([Client Browser / Mobile]) <-->|HTTPS / JSON / React Router| Frontend[React + Vite Frontend SPA]
    Frontend <-->|Axios + JWT Bearer| FastAPI[FastAPI REST API Server]
    FastAPI <-->|Pydantic v2 Validation| Routers[Auth / Products / Orders / Wishlist / Admin]
    Routers <-->|SQLAlchemy ORM + Connection Pool| MySQL[(MySQL Relational Database)]
```

---

## 5. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    LOGIN1 ||--o{ ORDERS : places
    LOGIN1 ||--o{ WISHLIST : owns
    CATEGORIES ||--o{ PRODUCTS : categorizes
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : ordered_as
    PRODUCTS ||--o{ WISHLIST : saved_in

    LOGIN1 {
        int id PK
        string name
        string email UK
        string password
        string role
        string phone
        timestamp created_at
    }

    CATEGORIES {
        int id PK
        string name UK
        string slug UK
        string icon
        string description
    }

    PRODUCTS {
        int id PK
        string name
        string brand
        string category_slug FK
        decimal price
        decimal original_price
        int discount_percent
        string image_url
        int stock
        decimal rating
        boolean is_featured
        boolean is_active
    }

    ORDERS {
        int id PK
        int user_id FK
        string full_name
        string phone
        text address
        string city
        string district
        string pincode
        string payment_method
        decimal subtotal
        decimal discount_amount
        decimal total_amount
        string status
        timestamp created_at
    }

    ORDER_ITEMS {
        int id PK
        int order_id FK
        int product_id FK
        string product_name
        decimal price
        int quantity
        string image
    }

    WISHLIST {
        int id PK
        int user_id FK
        int product_id FK
        timestamp created_at
    }
```

---

## 6. Functional Modules Description

1. **Authentication & Session Module (`app/routers/auth.py`):**
   - User registration with duplicate email validation.
   - User login with legacy plain-text password auto-upgrade to `bcrypt`.
   - JWT Access Token generation (HS256 algorithm with 24-hour expiration).
   - Password reset and account deletion with password re-verification.
2. **Product Catalog Module (`app/routers/products.py`):**
   - Dynamic listing with multi-criteria filtering: category, brand, min/max price.
   - Dynamic sorting (`price_asc`, `price_desc`, `rating_desc`, `newest`).
   - Live autocomplete search.
   - Stock and specifications retrieval.
3. **Cart & Purchasing Module (`app/routers/orders.py`):**
   - Client-side persistent cart synchronization.
   - Strict 10-digit phone and 6-digit PIN code delivery validation.
   - Server-side trusted price recalculation.
   - Promotional discount tier verification (Flat ₹1,000 off on qualifying totals).
   - Atomic database transactions with rollback on failure.
4. **Order History & Tracking Module:**
   - User-specific order listing preventing unauthorized viewing of other customers' orders.
   - Itemized invoice breakdown.
   - Multi-step status progression (`Pending` -> `Processing` -> `Shipped` -> `Delivered`).
5. **Administrative Portal Module (`app/routers/admin.py`):**
   - Store KPIs: Total Revenue, Total Orders, Total Products, Customer Count, Pending Dispatches.
   - Catalog management: Add new product with custom specs, edit stock, delete items.
   - Order fulfillment: Real-time status update dropdown.

---

## 7. API Specification Summary

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register new customer account |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT token |
| `POST` | `/api/auth/forgot-password` | Public | Reset account password |
| `GET` | `/api/auth/me` | Customer | Fetch current logged-in profile |
| `DELETE` | `/api/auth/delete-account` | Customer | Permanently delete account with password check |
| `GET` | `/api/categories` | Public | Retrieve all product categories |
| `GET` | `/api/products` | Public | List, filter, search, and sort products |
| `GET` | `/api/products/{id}` | Public | Retrieve product detail by ID |
| `POST` | `/api/orders` | Public / Customer | Create order with stock reservation |
| `GET` | `/api/orders` | Customer | List authenticated customer's orders |
| `GET` | `/api/orders/{id}` | Customer / Admin | View itemized invoice |
| `GET` | `/api/wishlist` | Customer | List saved wishlist products |
| `POST` | `/api/wishlist/toggle` | Customer | Add / Remove item from wishlist |
| `GET` | `/api/admin/stats` | Admin | Overall store KPI metrics |
| `GET` | `/api/admin/orders` | Admin | View all orders with status filtering |
| `PUT` | `/api/admin/orders/{id}/status` | Admin | Update order status |
| `POST` | `/api/admin/products` | Admin | Create new catalog product |
| `DELETE` | `/api/admin/products/{id}` | Admin | Delete product |

---

## 8. Testing Methodology & Verification Report

### Test Results Matrix
All test cases executed against the live backend via `test_e2e_flow.py`:

| Test ID | Test Scenario | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| **TC-01** | Backend Health Check | Return `{"status": "healthy"}` | **PASSED** |
| **TC-02** | Fetch Products Catalog | Return 31 seeded database products | **PASSED** |
| **TC-03** | Fetch Categories | Return 9 distinct categories | **PASSED** |
| **TC-04** | Admin Authentication | Verify bcrypt hash and issue JWT with `role: admin` | **PASSED** |
| **TC-05** | Admin KPI Stats | Return non-negative integer counts and gross revenue | **PASSED** |
| **TC-06** | Customer Registration | Store hashed password in `login1` and issue token | **PASSED** |
| **TC-07** | Server-Side Price Calculation | Recalculate price from DB and apply promotion | **PASSED** |
| **TC-08** | Atomic Stock Decrement | Deduct requested quantity from product stock (`200 -> 198`) | **PASSED** |
| **TC-09** | Order History Retrieval | Authenticated customer fetches their orders | **PASSED** |
| **TC-10** | Admin Order Status Update | Transition status from `Pending` to `Shipped` | **PASSED** |
| **TC-11** | React Production Build | Vite bundle builds with 0 errors | **PASSED** |

---

## 9. Viva Questions & Model Answers

**Q1: Why did you choose FastAPI over Flask or Django for this e-commerce project?**  
*Answer:* FastAPI provides native asynchronous request processing via ASGI, automatic request validation using Pydantic v2, and automatic OpenAPI interactive documentation. It offers significantly higher throughput compared to traditional WSGI frameworks, making it ideal for e-commerce API endpoints.

**Q2: How do you prevent price tampering during order placement?**  
*Answer:* In our implementation, the client only submits the `product_id` and `quantity`. The backend queries the database for each product, retrieves the trusted unit price, and computes the subtotal and discount server-side inside an atomic transaction. Client-supplied prices are completely disregarded.

**Q3: How are passwords secured in the database?**  
*Answer:* We use `bcrypt` with 12 salt rounds. When a user registers or resets their password, a one-way cryptographic hash is stored in table `login1`. During login, `bcrypt.checkpw` verifies the hash. For existing legacy plaintext accounts, the backend verifies them on their first login and automatically re-hashes their password in MySQL.

**Q4: How does stock management handle concurrent checkouts?**  
*Answer:* We use database row-level locking (`with_for_update()`) during order creation within an atomic database transaction. If requested stock exceeds available units, the transaction rolls back, preventing negative stock or over-selling.

---

## 10. Presentation Slide Deck Outline

- **Slide 1: Title Slide:** ECOMPROFF — Full-Stack Scalable E-Commerce Platform.
- **Slide 2: Problem Statement:** Legacy e-commerce vulnerabilities (plaintext passwords, hardcoded catalogs, price tampering).
- **Slide 3: Proposed Architecture:** React 19 Frontend + FastAPI Backend + MySQL Database.
- **Slide 4: Key Functional Modules:** Auth, Dynamic Catalog, Cart, Checkout, Order Tracking, Admin Portal.
- **Slide 5: Database & ER Diagram:** Relational design with `login1` user preservation, `products`, `orders`, and `order_items`.
- **Slide 6: Security Implementations:** `bcrypt` hashing, JWT bearer tokens, server-side price recalculation, parameterized queries.
- **Slide 7: Demonstration & Screenshots:** Storefront UI, Catalog filtering, Cart, Checkout confirmation, Admin portal.
- **Slide 8: Automated Test Verification:** Results of 11/11 passing test cases.
- **Slide 9: Cloud Deployment Strategy:** Vercel (Frontend), Render (FastAPI), Railway (MySQL).
- **Slide 10: Conclusion & Future Enhancements:** Integration with payment gateways (Razorpay/Stripe), AI product recommendations, and SMS notifications.
