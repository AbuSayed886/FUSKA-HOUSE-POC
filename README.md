# Fuska House QSR POS System

A complete Quick Service Restaurant (QSR) Point-of-Sale and Token Management System.

---

## 🏗️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | Angular 19+ (Standalone), Angular Material |
| Backend    | Spring Boot 3.5, Spring Security, JWT |
| Database   | Microsoft SQL Server Express          |
| Auth       | JWT (HS512), BCrypt password hashing |

---

## 🚀 Getting Started

### Prerequisites
- Java 21+
- Node.js 18+
- SQL Server Express (with TCP/IP enabled on port 1433)

### 1. Database Setup
Ensure SQL Server Express is running and TCP/IP is enabled on port 1433.

Run the init script to create the database and seed data:
```sql
-- Connect via SSMS and run:
-- backend/src/main/resources/init.sql
```

### 2. Backend
```powershell
cd backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
.\mvnw.cmd spring-boot:run
# Runs on http://localhost:8080
```

### 3. Frontend
```powershell
cd frontend
npm install
npx ng serve
# Runs on http://localhost:4200
```

---

## 🔑 Default Login Credentials

| Role     | Username  | Password     | Redirect     |
|----------|-----------|--------------|--------------|
| Admin    | admin     | admin123     | /admin       |
| Cashier  | cashier1  | cashier123   | /pos         |
| Kitchen  | kitchen1  | kitchen123   | /kitchen     |

---

## 📱 Features

### POS Counter (`/pos`) — Cashier Role
- Touch-friendly item grid with category filters
- Real-time cart management (add/remove/quantity)
- Payment methods: Cash, bKash, Nagad
- Token generation (F001, F002...) resetting daily
- Receipt dialog with Print support

### Kitchen Display (`/kitchen`) — Kitchen Role
- Live board with 3 columns: **PENDING → PREPARING → READY**
- Auto-refreshes every 5 seconds
- One-click status advancement
- LIVE indicator

### Admin Panel (`/admin`) — Admin Role
- **Dashboard**: Today's sales stats (orders, revenue, avg value)
- **Menu Setup**: Add/edit categories and items, toggle availability
- **Users**: Create staff accounts, toggle active status
- **Reports**: Daily sales report with item breakdown and payment summary

---

## 🗄️ Database Schema

8 tables: `roles`, `users`, `categories`, `items`, `orders`, `order_items`, `tokens`, `payments`

---

## 🔒 API Endpoints

| Method | Endpoint                    | Role             |
|--------|-----------------------------|------------------|
| POST   | /api/auth/login             | Public           |
| GET    | /api/items/available        | Any (Logged in)  |
| POST   | /api/orders                 | CASHIER, ADMIN   |
| GET    | /api/tokens/board           | KITCHEN, ADMIN   |
| PUT    | /api/tokens/{id}/status     | KITCHEN, ADMIN   |
| GET    | /api/reports/daily          | ADMIN            |
| POST   | /api/users                  | ADMIN            |
