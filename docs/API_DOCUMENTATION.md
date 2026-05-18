# Fuska House — REST API Documentation

**Base URL:** `http://localhost:8080/api`  
**Auth:** `Authorization: Bearer <jwt-token>` on all endpoints except login.

---

## 1. Authentication

### POST `/api/auth/login` — Public
```json
// Request
{ "username": "admin", "password": "admin123" }

// Response 200
{ "token": "eyJ...", "username": "admin", "fullName": "System Admin", "role": "ADMIN" }
```

### GET `/api/auth/me` — Any role
```json
// Response 200
{ "id": 1, "username": "admin", "fullName": "System Admin", "role": "ADMIN", "isActive": true }
```

---

## 2. Items

### GET `/api/items` — Any role
Returns all items including unavailable ones.

### GET `/api/items/available` — Any role
Returns only available items (use this for POS display).

**Response for both:**
```json
[
  { "id": 1, "itemName": "Fuska", "categoryId": 1, "categoryName": "Fuska", "price": 30.00, "isAvailable": true }
]
```

### POST `/api/items` — ADMIN only
```json
// Request
{ "itemName": "New Item", "categoryId": 2, "price": 45.00 }

// Response 200
{ "id": 11, "itemName": "New Item", "categoryId": 2, "categoryName": "Chotpoti", "price": 45.00, "isAvailable": true }
```

### PUT `/api/items/{id}` — ADMIN only
```json
// Request — include all fields
{ "itemName": "Updated Name", "categoryId": 2, "price": 48.00, "isAvailable": false }
// Response 200 — updated item object
```

### DELETE `/api/items/{id}` — ADMIN only
```
Response: 204 No Content
```

---

## 3. Categories

### GET `/api/categories` — Any role
```json
[
  { "id": 1, "categoryName": "Fuska", "isActive": true },
  { "id": 2, "categoryName": "Chotpoti", "isActive": true }
]
```

### POST `/api/categories` — ADMIN only
```json
// Request
{ "categoryName": "Desserts" }
// Response 200
{ "id": 5, "categoryName": "Desserts", "isActive": true }
```

### PUT `/api/categories/{id}` — ADMIN only
```json
{ "categoryName": "Updated Name" }
```

---

## 4. Orders

### POST `/api/orders` — CASHIER, ADMIN
Places an order and auto-generates a token (F001, F002...).

```json
// Request
{
  "items": [
    { "itemId": 1, "quantity": 2 },
    { "itemId": 4, "quantity": 1 }
  ],
  "paymentMethod": "CASH"
}
// paymentMethod options: CASH | BKASH | NAGAD

// Response 200
{
  "id": 1,
  "tokenNumber": "F001",
  "cashierName": "Cashier One",
  "totalAmount": 95.00,
  "orderStatus": "CONFIRMED",
  "paymentMethod": "CASH",
  "paymentStatus": "PAID",
  "orderDate": "2026-05-03T21:38:12",
  "items": [
    { "itemId": 1, "itemName": "Fuska", "quantity": 2, "unitPrice": 30.00, "subtotal": 60.00 },
    { "itemId": 4, "itemName": "Chotpoti", "quantity": 1, "unitPrice": 35.00, "subtotal": 35.00 }
  ]
}
```

### GET `/api/orders` — Any role
Today's orders. Response: array of order objects above.

### GET `/api/orders/{id}` — Any role
Single order. `404` if not found.

### PUT `/api/orders/{id}/cancel` — CASHIER, ADMIN
```json
// Response 200 — order with orderStatus: "CANCELLED"
// Response 400 — if already served/cancelled
```

---

## 5. Tokens

Token lifecycle: `PENDING → PREPARING → READY → SERVED`

### GET `/api/tokens` — Any role
All today's tokens.
```json
[
  { "id": 1, "tokenNumber": "F001", "orderId": 1, "status": "PENDING", "createdAt": "...", "updatedAt": "..." }
]
```

### GET `/api/tokens/board` — Any role
Grouped by status for kitchen display (only PENDING, PREPARING, READY).
```json
{
  "PENDING":   [{ "id": 1, "tokenNumber": "F001", ... }],
  "PREPARING": [],
  "READY":     []
}
```

### PUT `/api/tokens/{id}/status` — KITCHEN, ADMIN
Advance token to next status. Must follow sequence — skipping returns `400`.
```json
// Request
{ "status": "PREPARING" }

// Response 200 — updated token
// Response 400 — "Invalid status transition: PENDING -> READY"
```

---

## 6. Reports

### GET `/api/reports/daily?date=yyyy-MM-dd` — ADMIN only
`date` defaults to today if omitted.
```json
// Response 200
{
  "date": "2026-05-03",
  "totalOrders": 2,
  "totalSales": 145.00,
  "itemSales": [
    { "itemName": "Fuska", "quantitySold": 2, "totalAmount": 60.00 }
  ],
  "paymentSummary": [
    { "method": "CASH", "count": 2, "totalAmount": 145.00 }
  ]
}
```

---

## 7. Users

### GET `/api/users` — ADMIN only
```json
[
  { "id": 1, "username": "admin", "fullName": "System Admin", "role": "ADMIN", "isActive": true }
]
```

### POST `/api/users` — ADMIN only
```json
// Request
{ "username": "cashier2", "password": "secret", "fullName": "Cashier Two", "role": "CASHIER" }
// roles: ADMIN | CASHIER | KITCHEN
// Response 200 — created user (no password field)
```

### PUT `/api/users/{id}/toggle-status` — ADMIN only
```json
// Response 200 — user with toggled isActive value
```

---

## 8. Error Format

```json
{
  "timestamp": "2026-05-03T21:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Description of the error"
}
```

| Code | Meaning |
|------|---------|
| 200  | OK |
| 204  | Deleted |
| 400  | Validation / bad transition |
| 401  | Missing or invalid JWT |
| 403  | Insufficient role |
| 404  | Resource not found |
| 500  | Server error |

---

## Quick PowerShell Test

```powershell
# Login and store token
$r = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -ContentType "application/json" -Body '{"username":"admin","password":"admin123"}'
$h = @{ Authorization = "Bearer $($r.token)" }

# Get items, place order, check board, get report
Invoke-RestMethod "http://localhost:8080/api/items/available" -Headers $h
Invoke-RestMethod "http://localhost:8080/api/orders" -Method POST -ContentType "application/json" -Headers $h -Body '{"items":[{"itemId":1,"quantity":1}],"paymentMethod":"CASH"}'
Invoke-RestMethod "http://localhost:8080/api/tokens/board" -Headers $h
Invoke-RestMethod "http://localhost:8080/api/reports/daily" -Headers $h
```
