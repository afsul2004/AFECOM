# ECOMPROFF — Full-Stack E-Commerce Platform

A production-grade, responsive e-commerce web application built with **React (Vite)**, **Python FastAPI**, and **MySQL**.

---

## 🚀 Technology Stack

- **Frontend:** React 19, Vite, React Router v7, Lucide React Icons, Axios, Context API, Vanilla CSS Design System.
- **Backend:** Python 3.14, FastAPI, SQLAlchemy ORM, Pydantic v2, PyMySQL / MySQL Connector, Uvicorn.
- **Database:** MySQL 8.0 / MariaDB (XAMPP compatible) and Cloud MySQL (Railway / Aiven).
- **Security:** Bcrypt password hashing, JWT Bearer tokens, Parameterized SQL queries, Server-side price recalculation, Atomic transactions with rollback.

---

## 📂 Project Architecture

```
C:\Ecomproff\
├── backend\
│   ├── app\
│   │   ├── main.py                  # FastAPI entrypoint & CORS middleware
│   │   ├── config.py                # Pydantic Settings & environment variables
│   │   ├── database.py              # SQLAlchemy connection engine & pooled sessions
│   │   ├── models.py                # ORM models (User/login1, Product, Category, Order, OrderItem, Wishlist)
│   │   ├── schemas.py               # Pydantic request & response validation schemas
│   │   ├── security.py              # Bcrypt hashing & JWT token encoding/decoding
│   │   ├── dependencies.py          # Auth & Role verification guards
│   │   └── routers\
│   │       ├── auth.py              # /api/auth (Register, Login, Password Reset, Profile)
│   │       ├── products.py          # /api/products (Catalogue, Search, Filtering, Sorting)
│   │       ├── categories.py        # /api/categories (Category navigation)
│   │       ├── orders.py            # /api/orders (Checkout, Atomic stock decrement, History)
│   │       ├── wishlist.py          # /api/wishlist (User wishlist toggle & fetch)
│   │       └── admin.py             # /api/admin (Dashboard metrics, Product CRUD, Order status)
│   ├── migrations\
│   │   ├── schema.sql               # MySQL DDL schema
│   │   └── seed_data.py             # Seeding 31 authentic products, 9 categories & admin account
│   ├── requirements.txt
│   └── .env
│
├── frontend\
│   ├── src\
│   │   ├── api\client.js            # Axios client with automated Bearer auth injection
│   │   ├── context\                 # AuthContext, CartContext, WishlistContext
│   │   ├── components\              # Navbar, Footer, ProductCard, Toast, LoadingSpinner, AdminRoute
│   │   ├── pages\                   # Home, Products, ProductDetail, Search, Cart, Checkout, Orders, Auth, Admin
│   │   ├── index.css                # Global responsive design system
│   │   ├── App.jsx                  # React Router configuration (20 routes)
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── test_e2e_flow.py                 # Full integration test suite
├── DEPLOYMENT_GUIDE.md              # Cloud deployment manual
└── PROJECT_DOCUMENTATION.md         # Final-year college project report & viva guide
```

---

## ⚡ Quick Start & Execution

### 1. Database Setup
1. Ensure MySQL is running on port `3306` (via MySQL80 or XAMPP).
2. Run the database initialization and seed script:
```bash
cd backend/migrations
python seed_data.py
```
*Default Admin Credentials:* `admin@ecomproff.com` / `Admin@123`

### 2. Backend Startup
```bash
cd backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
- API Health: `http://127.0.0.1:8000/api/health`
- Interactive OpenAPI Docs: `http://127.0.0.1:8000/docs`

### 3. Frontend Startup
```bash
cd frontend
npm run dev
```
- Local Storefront URL: `http://127.0.0.1:5173/`

### 4. Run Automated Integration Test Suite
```bash
python test_e2e_flow.py
```

---

## 🔒 Security Best Practices Implemented
- Passwords hashed with `bcrypt` (12 rounds) — plaintext passwords are never stored.
- Existing legacy passwords from `login1.sql` automatically migrated to `bcrypt` upon login.
- Orders verified against database prices — frontend price tampering is impossible.
- Atomic stock decrements prevent over-selling and roll back upon failure.
- Protected admin routes guarded via JWT role verification (`role == 'admin'`).
