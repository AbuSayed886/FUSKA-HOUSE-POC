# Fuska House — User Guide
### Login Credentials & Basic Usage

---

## 🔑 Login Credentials

Open your browser and go to: **http://localhost:4200**

| Role    | Username   | Password     | What you can do |
|---------|------------|--------------|-----------------|
| **Admin**   | `admin`    | `admin123`   | Everything — menu, users, reports, POS, kitchen |
| **Cashier** | `cashier1` | `cashier123` | Take orders at the POS counter |
| **Kitchen** | `kitchen1` | `kitchen123` | View and manage the kitchen token queue |

> **Tip:** The login page has three quick-fill buttons at the bottom (Admin / Cashier / Kitchen). Click one, then click **Sign In**.

---

## 🖥️ Starting the System

You need to run **two terminals** every time you start the system:

### Terminal 1 — Backend (Spring Boot)
```powershell
cd h:\0CODE_LEARNING\Projects\fuska-house\backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
.\mvnw.cmd spring-boot:run
```
Wait until you see:
```
Started FuskaHouseBackendApplication in X seconds
```

### Terminal 2 — Frontend (Angular)
```powershell
cd h:\0CODE_LEARNING\Projects\fuska-house\frontend
npx ng serve
```
Wait until you see:
```
➜  Local:   http://localhost:4200/
```

Then open **http://localhost:4200** in your browser.

---

## 💳 Cashier — How to Take an Order

1. **Login** as `cashier1` / `cashier123` → you land on the **POS Counter**

2. **Select items** by tapping the item cards on the left:
   - Items are grouped by category (All / Fuska / Chotpoti / Drinks / Extras)
   - A number badge appears on items in your cart
   - Tap the same item again to increase quantity

3. **Adjust quantities** in the right panel:
   - Tap **+** to increase, **−** to decrease
   - If quantity reaches 0, the item is removed from cart
   - Use the trash icon to clear the entire cart

4. **Select payment method** at the bottom right:
   - **Cash** — customer pays cash at counter
   - **bKash** — mobile banking
   - **Nagad** — mobile banking

5. **Place Order** — tap the orange "Place Order" button
   - A receipt dialog will appear with the **TOKEN NUMBER** (e.g., F001)
   - Tell the customer their token number
   - Optionally click **Print** to print the receipt
   - Click **Done** to close and take the next order

6. **Logout** — tap the logout icon (→) in the top right corner

---

## 🍳 Kitchen Staff — How to Process Orders

1. **Login** as `kitchen1` / `kitchen123` → you land on the **Kitchen Display Board**

2. The board has **3 columns**:

   | Column | Color | Meaning |
   |--------|-------|---------|
   | PENDING | 🟠 Orange | Order placed, not yet started |
   | PREPARING | 🔵 Blue | Currently being cooked |
   | READY | 🟢 Green | Ready for pickup/serving |

3. **Process a token:**
   - When a new order appears in **PENDING**, tap **"Start Preparing"**
   - When food is ready, tap **"Mark Ready"** — the number will flash green
   - When the customer collects it, tap **"Mark Served"** — it disappears

4. The board **refreshes automatically every 5 seconds** — you'll see new orders appear on their own.

---

## 👨‍💼 Admin — How to Manage the System

1. **Login** as `admin` / `admin123` → you land on the **Admin Dashboard**

### Dashboard
- Shows today's: Total Orders, Total Sales, Active Tokens, Average Order Value
- Shows Top Selling Items and Payment Method breakdown

### Menu Setup (`/admin/menu`)
- **Add a Category**: Type the category name and click Add
- **Add an Item**: Fill in Name, select Category, enter Price, click Add
- **Toggle Availability**: Use the toggle switch in the items table to show/hide items from the POS

### Users (`/admin/users`)
- **Add a User**: Fill in username, full name, password, select role, click Add
- **Enable/Disable**: Click the block/check icon next to any user

### Reports (`/admin/reports`)
- Pick a date from the date picker and click **Load**
- View: Total orders, Total sales, Item-by-item breakdown, Payment method totals

---

## ❓ Common Issues

### "Invalid credentials" error
- Make sure the backend is running (Terminal 1)
- Check the username and password from the table above
- Passwords are case-sensitive

### Items not showing on POS
- Make sure the backend is running
- Go to Admin → Menu Setup and check that items have the availability toggle ON (blue)

### Kitchen board is empty
- Ensure you are logged in as `kitchen1` (not admin)
- Check that an order has been placed from the POS
- Wait up to 5 seconds for the auto-refresh

### Backend won't start
- Check that SQL Server Express is running:
  ```powershell
  Get-Service -Name "MSSQL`$SQLEXPRESS"
  ```
- If stopped, start it (requires admin rights)

### Port already in use
- Backend (8080): another Spring Boot instance may be running — close it
- Frontend (4200): another `ng serve` may be running — close it or use `npx ng serve --port 4201`

---

## 🔐 Changing a Password

Currently passwords can only be changed by an **Admin** via the backend:

```powershell
# Connect to the database and update the hash
# (The system re-hashes passwords from DataInitializer on startup)
# To change permanently, update the DataInitializer.java file:
# resetPassword("cashier1", "your-new-password");
```

For a quick change via Admin UI — delete the user and recreate with a new password.

---

## 📞 System Summary

```
Browser  →  http://localhost:4200   (Angular Frontend)
Backend  →  http://localhost:8080   (Spring Boot API)
Database →  localhost:1433          (SQL Server Express)
Database name: fuska_house_db
DB User: fuska_user / Fuska@2026
```
