# Software Requirements Specification (SRS)
# Fuska House — Quick Service Restaurant POS & Token Management System

**Document Version:** 1.0  
**Date:** May 2026  
**Status:** Released  

---

## Table of Contents

1. [Introduction](#1-introduction)  
2. [Overall Description](#2-overall-description)  
3. [System Features & Functional Requirements](#3-system-features--functional-requirements)  
4. [Non-Functional Requirements](#4-non-functional-requirements)  
5. [User Roles & Access Control](#5-user-roles--access-control)  
6. [Database Requirements](#6-database-requirements)  
7. [System Architecture](#7-system-architecture)  
8. [External Interface Requirements](#8-external-interface-requirements)  
9. [Constraints & Assumptions](#9-constraints--assumptions)  

---

## 1. Introduction

### 1.1 Purpose
This document defines the software requirements for **Fuska House**, a Quick Service Restaurant (QSR) Point-of-Sale and Token Management System. It is intended for developers, testers, and stakeholders.

### 1.2 Scope
The system enables counter-based food ordering with real-time kitchen display and daily sales reporting. It operates as a local-network web application, accessible via any modern browser.

### 1.3 Definitions

| Term | Definition |
|------|-----------|
| **Token** | A unique daily order identifier (e.g., F001) given to each customer |
| **POS** | Point of Sale — the cashier interface for taking orders |
| **KDS** | Kitchen Display System — the kitchen screen showing active tokens |
| **QSR** | Quick Service Restaurant — a fast-food style operation |
| **JWT** | JSON Web Token — used for stateless API authentication |
| **BCrypt** | Password hashing algorithm used for secure credential storage |

### 1.4 Overview
The system consists of three primary views:
- **POS Counter** — used by cashiers to enter orders
- **Kitchen Display** — used by kitchen staff to manage token queue
- **Admin Panel** — used by managers for menu management and reports

---

## 2. Overall Description

### 2.1 Product Perspective
Fuska House POS is a standalone web application deployed on a local machine or local-area network server. It does not require internet access after the initial setup.

### 2.2 Product Functions (Summary)

| Function | Description |
|----------|-------------|
| Authentication | Role-based login with JWT tokens |
| Order Entry | Cashier selects items, quantity, and payment method |
| Token Generation | Auto-generated sequential daily token (F001–F999) |
| Kitchen Queue | Real-time FIFO display with status management |
| Payment Recording | Cash, bKash, Nagad payment methods |
| Menu Management | Admin CRUD for categories and items |
| User Management | Admin creates and manages staff accounts |
| Daily Reporting | Sales totals, item breakdown, payment summary |

### 2.3 User Classes

| Class | Description |
|-------|-------------|
| Admin | Full system access; manages menu, users, views reports |
| Cashier | Creates orders, manages cart, processes payment |
| Kitchen Staff | Views and advances token status on KDS |

### 2.4 Operating Environment
- **Server OS:** Windows (local machine)
- **Browser:** Chrome, Edge (modern Chromium-based)
- **Network:** Local network / localhost
- **Database:** Microsoft SQL Server Express 2019+
- **Backend Runtime:** Java 21 (JVM)
- **Frontend:** Angular 19 SPA

---

## 3. System Features & Functional Requirements

---

### 3.1 Authentication Module

#### FR-AUTH-01: User Login
- The system shall provide a login page accessible at `/login`.
- Users shall authenticate using a username and password.
- On success, a JWT token shall be issued and stored in `localStorage`.
- The JWT shall expire after 24 hours.

#### FR-AUTH-02: Role-Based Redirect
- After login, users shall be redirected based on their role:
  - `CASHIER` → `/pos`
  - `KITCHEN` → `/kitchen`
  - `ADMIN` → `/admin`

#### FR-AUTH-03: Protected Routes
- All routes except `/login` shall require a valid JWT.
- Accessing a protected route without a token shall redirect to `/login`.

#### FR-AUTH-04: Logout
- Users shall be able to log out from any screen via a toolbar icon.
- Logout shall clear the JWT from storage and redirect to `/login`.

---

### 3.2 POS (Point of Sale) Module

#### FR-POS-01: Menu Display
- The POS screen shall display all **available** items in a touch-friendly grid.
- Items shall be filterable by category via tab buttons.
- Each item card shall show the item name and price.

#### FR-POS-02: Cart Management
- Tapping an item card shall add it to the cart.
- Cart shall support quantity increase, decrease, and removal.
- A quantity badge shall be shown on the item card if it's in the cart.
- A "Clear Cart" button shall reset the entire cart.

#### FR-POS-03: Payment Selection
- The cashier shall select one payment method: **Cash**, **bKash**, or **Nagad**.
- The "Place Order" button shall remain disabled until at least one item and a payment method are selected.

#### FR-POS-04: Order Placement
- On placing an order:
  1. An `Order` record shall be created with status `CONFIRMED`.
  2. A `Token` record shall be created with status `PENDING`.
  3. A `Payment` record shall be created with status `PAID`.
  4. The token number shall follow the pattern `F001`, resetting daily at midnight.
- A receipt dialog shall appear displaying the token number prominently.

#### FR-POS-05: Receipt
- The receipt shall include: token number, order items, quantities, subtotals, total amount, payment method, and status.
- A **Print** button shall trigger the browser print dialog.

---

### 3.3 Kitchen Display (KDS) Module

#### FR-KDS-01: Board Display
- The kitchen screen shall show a 3-column Kanban board: **PENDING**, **PREPARING**, **READY**.
- Each column shall show all today's tokens with matching status.
- Each token card shall display the token number and order time.

#### FR-KDS-02: Auto Refresh
- The board shall auto-refresh every **5 seconds** to reflect new orders.
- A **LIVE** indicator shall be shown in the toolbar.

#### FR-KDS-03: Status Advancement
- Kitchen staff shall advance a token's status by clicking the action button on the card.
- Valid transitions: `PENDING → PREPARING → READY → SERVED`.
- A served token is removed from the board.
- Invalid or reverse transitions shall be rejected by the API.

---

### 3.4 Admin Panel

#### FR-ADMIN-01: Dashboard
- The dashboard shall show today's stats:
  - Total orders count
  - Total sales amount
  - Number of active (non-served) tokens
  - Average order value

#### FR-ADMIN-02: Menu Management
- Admin shall be able to **add** new categories.
- Admin shall be able to **add** new items with name, category, and price.
- Admin shall be able to **toggle availability** of any item (available/unavailable items will not appear on the POS).

#### FR-ADMIN-03: User Management
- Admin shall be able to create new staff accounts with username, full name, password, and role.
- Admin shall be able to toggle a user's active/inactive status.
- Inactive users shall be unable to log in.

#### FR-ADMIN-04: Reports
- Admin shall select a date and load a daily sales report.
- The report shall include:
  - Total orders and total sales
  - Per-item sales (name, quantity sold, total amount)
  - Payment method breakdown (method, count, total amount)

---

## 4. Non-Functional Requirements

### 4.1 Performance
- The POS screen shall load all available items within **2 seconds** on localhost.
- Order placement (API round-trip) shall complete within **1 second** on localhost.
- The kitchen board shall refresh within **500ms** of a status change.

### 4.2 Security
- Passwords shall be stored as BCrypt hashes (cost factor 10).
- All API endpoints except `/api/auth/login` shall require a valid Bearer JWT.
- JWT signing shall use HS512 algorithm.
- CORS shall be configured to allow only `http://localhost:4200`.

### 4.3 Usability
- The POS interface shall be operable with touch (finger-sized tap targets ≥ 44px).
- The kitchen board shall be readable from a distance (token number font ≥ 36px).
- The UI shall follow a dark theme with high contrast for kitchen environments.

### 4.4 Reliability
- The system shall support continuous operation during a restaurant's operating hours (12–16 hours/day).
- Token numbering shall reset to `F001` automatically at midnight without manual intervention.

### 4.5 Maintainability
- The backend uses a layered architecture: Controller → Service → Repository.
- Frontend uses lazy-loaded standalone Angular components.
- No hardcoded business logic in controllers.

---

## 5. User Roles & Access Control

| Endpoint / Feature         | ADMIN | CASHIER | KITCHEN |
|----------------------------|:-----:|:-------:|:-------:|
| Login                      | ✅    | ✅      | ✅      |
| View menu items            | ✅    | ✅      | ✅      |
| Create order               | ✅    | ✅      | ❌      |
| Cancel order               | ✅    | ✅      | ❌      |
| View kitchen board         | ✅    | ❌      | ✅      |
| Update token status        | ✅    | ❌      | ✅      |
| Manage menu (CRUD)         | ✅    | ❌      | ❌      |
| Manage users               | ✅    | ❌      | ❌      |
| View reports               | ✅    | ❌      | ❌      |

---

## 6. Database Requirements

### 6.1 Tables

| Table         | Purpose |
|---------------|---------|
| `roles`       | Stores role definitions (ADMIN, CASHIER, KITCHEN) |
| `users`       | Staff accounts with BCrypt-hashed passwords |
| `categories`  | Item groupings (Fuska, Chotpoti, Drinks, Extras) |
| `items`       | Menu items with price and availability flag |
| `orders`      | Customer orders with status and totals |
| `order_items` | Line items per order (item, quantity, price snapshot) |
| `tokens`      | FIFO queue entries with status tracking |
| `payments`    | Payment records linked to orders |

### 6.2 Key Constraints
- `token_number` is unique per day (enforced in application logic).
- `order_items.unit_price` captures price at time of order (immutable).
- `users.is_active = false` blocks login at application layer.

---

## 7. System Architecture

```
┌─────────────────────────────────────────────────┐
│              Browser (Angular SPA)               │
│  /login  /pos  /kitchen  /admin                 │
│  JWT stored in localStorage                     │
└─────────────────┬──────────────────────────────┘
                  │ HTTP REST (Bearer JWT)
                  ▼
┌─────────────────────────────────────────────────┐
│         Spring Boot API (:8080)                  │
│  SecurityConfig → JwtAuthFilter → Controllers   │
│  Controllers → Services → Repositories          │
└─────────────────┬──────────────────────────────┘
                  │ JPA / Hibernate
                  ▼
┌─────────────────────────────────────────────────┐
│     SQL Server Express (:1433)                   │
│     Database: fuska_house_db                    │
└─────────────────────────────────────────────────┘
```

---

## 8. External Interface Requirements

### 8.1 User Interface
- Responsive layout supporting 1280×720 minimum resolution.
- Angular Material components with custom dark orange theme.
- Google Fonts (Inter) for typography.
- Material Icons for iconography.

### 8.2 Hardware Interface
- Standard desktop/laptop with keyboard and mouse or touchscreen.
- Kitchen display: any screen with a browser, ideally mounted wall display.

### 8.3 Software Interface
- SQL Server Express with TCP/IP enabled on port 1433.
- SQL Server Authentication mode (Mixed Mode) required.

---

## 9. Constraints & Assumptions

### Constraints
- The system operates on a single restaurant location (no multi-branch support in v1.0).
- No online payment gateway integration (payments recorded manually).
- No customer-facing display or self-order kiosk in v1.0.
- Report exports (PDF/Excel) are not included in v1.0.

### Assumptions
- All users operate on the same local network.
- A single SQL Server instance is shared by all services.
- Clock synchronization across devices is not required (server time is used).
- Internet access is not required after initial npm/Maven dependency download.

---

*End of SRS Document*
