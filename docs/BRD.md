# Business Requirements Document (BRD)
# Fuska House — QSR POS & Token Management System

**Document Version:** 1.0  
**Date:** May 2026  
**Prepared by:** Development Team  
**Document Type:** Business Requirements Document  
**Status:** Approved & Implemented  

---

## 1. Executive Summary

Fuska House is a popular local street food restaurant (fuchka/fuska specialty) operating from a physical counter. As customer volume grew, manual order management caused delays, lost orders, and customer confusion about pickup sequence.

This project delivers a **digital Quick Service Restaurant (QSR) system** — a counter POS with a token-based kitchen queue — to eliminate these problems and improve operational speed, accuracy, and customer satisfaction.

---

## 2. Business Background

### 2.1 About the Business

| Field | Detail |
|-------|--------|
| Business Name | Fuska House |
| Business Type | Quick Service Restaurant (Street Food Counter) |
| Specialty | Fuska (fuchka), Chotpoti, Drinks |
| Operation Model | Counter service — customer orders, waits, collects |
| Staff | 1–2 Cashiers, 2–3 Kitchen Staff, 1 Manager |

### 2.2 Current State (Before System)

- Orders taken verbally or on paper slips
- No formal queue — customers crowd the counter
- Kitchen staff rely on memory or handwritten notes
- No daily sales tracking — manual counting at end of day
- No way to know how many orders are pending vs ready

### 2.3 Business Problems to Solve

| # | Problem | Impact |
|---|---------|--------|
| 1 | No token/queue system | Customers don't know when to collect — crowding, disputes |
| 2 | Orders missed or duplicated | Revenue loss and customer dissatisfaction |
| 3 | Kitchen has no visibility | Food prepared in wrong order, slow throughput |
| 4 | No sales data | Cannot plan stock, staffing, or pricing |
| 5 | No staff accountability | Can't track which cashier placed which order |

---

## 3. Business Objectives

| # | Objective | Measurable Goal |
|---|-----------|-----------------|
| BO-1 | Eliminate order confusion with token system | Zero order mix-ups after go-live |
| BO-2 | Speed up counter service | Reduce average service time by 30% |
| BO-3 | Give kitchen real-time queue visibility | Kitchen always knows next order to prepare |
| BO-4 | Enable daily sales reporting | Manager reviews daily report every evening |
| BO-5 | Digitize staff management | All users have individual login accounts |

---

## 4. Stakeholders

| Stakeholder | Role | Interest |
|-------------|------|----------|
| Restaurant Owner / Manager | Decision maker | ROI, reports, staff control |
| Cashier Staff | Daily user | Easy, fast order entry |
| Kitchen Staff | Daily user | Clear, visible order queue |
| Customers | End beneficiaries | Fast service, know their token status |
| Developer / IT | System builder | Clear, stable requirements |

---

## 5. Business Requirements

### BR-01 — Token-Based Order System
**As a** cashier, **I need to** generate a unique token number for each order **so that** customers know their place in the queue and can be called by number.

- Tokens reset daily starting from F001
- Tokens are sequential and non-repeating within a day
- Token number is printed/displayed on the customer receipt

---

### BR-02 — POS Order Entry
**As a** cashier, **I need to** quickly enter a customer's order **so that** I can serve the next customer without delay.

- Menu items displayed visually (no typing needed)
- Items grouped by category for fast navigation
- Quantities adjustable from the screen
- Order total calculated automatically
- Payment method recorded (Cash / bKash / Nagad)

---

### BR-03 — Kitchen Display Board
**As a** kitchen staff member, **I need to** see all pending orders in sequence **so that** I prepare them in the right order without missing any.

- Screen shows: Pending → Preparing → Ready columns
- I can move a token forward with one tap
- Screen updates automatically — no manual refresh needed

---

### BR-04 — Sales Reporting
**As a** manager, **I need to** see today's sales summary **so that** I can track performance and manage the business.

- Total number of orders per day
- Total revenue per day
- Breakdown by item (how many of each item sold)
- Breakdown by payment method

---

### BR-05 — Staff Login & Access Control
**As an** owner, **I need** each staff member to have their own login **so that** I can track who placed which orders and restrict system access by role.

- 3 roles: Admin, Cashier, Kitchen
- Each role sees only their relevant screen
- Admin can create/disable user accounts

---

### BR-06 — Menu Management
**As an** admin, **I need to** add, edit, and hide menu items **so that** the POS always shows the current available menu.

- Add/edit item name, category, and price
- Toggle items available/unavailable without deleting
- Add new categories as the menu grows

---

## 6. Business Rules

| Rule | Description |
|------|-------------|
| BR-RULE-01 | Token numbers reset to F001 every day at midnight |
| BR-RULE-02 | A token can only move forward: PENDING → PREPARING → READY → SERVED |
| BR-RULE-03 | A cancelled order cannot be served |
| BR-RULE-04 | Prices are locked at time of order (price changes don't affect existing orders) |
| BR-RULE-05 | Unavailable items do not appear on the POS screen |
| BR-RULE-06 | Only Admin can see sales reports |
| BR-RULE-07 | A cashier cannot access the kitchen board, and vice versa |

---

## 7. Business Process Flow

### Order-to-Serve Process

```
Customer arrives at counter
        ↓
Cashier selects items on POS
        ↓
Cashier selects payment method
        ↓
Cashier clicks "Place Order"
        ↓
System generates Token (e.g. F007)
        ↓
Receipt printed / shown to customer
        ↓
Token appears on Kitchen Display (PENDING)
        ↓
Kitchen staff clicks "Start Preparing"  ← token moves to PREPARING
        ↓
Food is prepared
        ↓
Kitchen staff clicks "Mark Ready"       ← token moves to READY
        ↓
Customer is called by token number
        ↓
Kitchen staff clicks "Mark Served"      ← token removed from board
        ↓
Customer collects food ✅
```

---

## 8. Scope

### In Scope (v1.0)
- ✅ Counter POS for a single branch
- ✅ Token-based kitchen queue (PENDING/PREPARING/READY/SERVED)
- ✅ 3 user roles: Admin, Cashier, Kitchen
- ✅ Daily sales reports
- ✅ Menu and user management
- ✅ Cash, bKash, Nagad payment recording
- ✅ Local network deployment

### Out of Scope (Future Versions)
- ❌ Customer-facing self-ordering kiosk
- ❌ Customer-facing token display screen
- ❌ Online ordering / delivery integration
- ❌ Inventory / stock management
- ❌ Multi-branch support
- ❌ SMS/WhatsApp notifications
- ❌ Loyalty points / customer accounts
- ❌ PDF/Excel report export
- ❌ Payment gateway integration (online payments)

---

## 9. Assumptions & Constraints

### Assumptions
- A PC/laptop is available at the counter running Windows
- All staff have access to the local network (Wi-Fi or LAN)
- The kitchen has a screen (tablet or monitor) accessible via browser
- Kitchen staff can operate basic touchscreen/mouse navigation
- The owner/manager operates on the same local network

### Constraints
- Must work on the existing hardware (no new server purchase required)
- Must be affordable — no SaaS subscription costs
- Staff training time is limited — UI must be self-explanatory
- Internet connectivity is not guaranteed — system must work offline (LAN only)

---

## 10. Success Criteria

The system is considered successfully delivered when:

| # | Criterion |
|---|-----------|
| SC-1 | A cashier can place a complete order in under 30 seconds |
| SC-2 | Kitchen staff see new orders appear without refreshing |
| SC-3 | Token numbers never duplicate within a day |
| SC-4 | Manager can view today's total sales in one click |
| SC-5 | All 3 roles can log in and access only their screens |
| SC-6 | The system runs without internet access |

---

## 11. Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Staff resistance to technology | Medium | High | Simple UI with big touch buttons |
| Power outage during service | Low | High | UPS for key machines |
| PC failure | Low | High | Daily DB backup |
| Wrong token given to customer | Low | Medium | Large, clear token number on receipt |
| Network disconnection | Low | High | Ensure wired LAN where possible |

---

*End of Business Requirements Document*
