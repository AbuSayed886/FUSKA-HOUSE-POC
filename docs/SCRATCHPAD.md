# Fuska House — Developer Scratchpad

This document captures real decisions, problems hit, commands run, and technical notes recorded during development. Intended as a reference for future maintenance.

---

## Environment Setup Notes

### Java
```powershell
# Java 21 found at:
C:\Program Files\Java\jdk-21

# Set for current terminal session:
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"

# Maven Wrapper (no global Maven install needed):
.\mvnw.cmd spring-boot:run
.\mvnw.cmd compile
.\mvnw.cmd package -DskipTests
```

### Node / Angular
```powershell
# Node 24.13.1 installed. Angular CLI used via npx:
npx ng serve
npx ng build

# No global `ng` install required.
```

### SQL Server Express
- Instance: `MSSQL$SQLEXPRESS` (service name)
- Instance path: `localhost\SQLEXPRESS`
- TCP port: **1433** (had to be enabled manually)
- Database: `fuska_house_db`
- SQL Login: `fuska_user` / `Fuska@2026`

---

## SQL Server — TCP/IP Fix

**Problem:** Java JDBC cannot use shared memory (like `sqlcmd` does). Named instance `localhost\SQLEXPRESS` requires SQL Browser service (UDP 1434) to resolve the port. SQL Browser was stopped and wouldn't start without admin.

**Fix applied:**
1. Used elevated PowerShell (`Start-Process powershell -Verb RunAs`) to:
   - Set `HKLM:\...\SuperSocketNetLib\Tcp` → `Enabled = 1`
   - Set `IPAll\TcpPort = 1433`
   - Set `IPAll\TcpDynamicPorts = ""`
2. Restarted the `MSSQL$SQLEXPRESS` service
3. Verified with: `netstat -an | findstr 1433` → saw `0.0.0.0:1433 LISTENING`

**Connection string that works:**
```
jdbc:sqlserver://localhost:1433;databaseName=fuska_house_db;trustServerCertificate=true;encrypt=false
```

---

## SQL Authentication

**Problem:** `integratedSecurity=true` in JDBC requires `sqljdbc_auth.dll` to be present in `java.library.path`. Not available in this environment.

**Fix:** Created a SQL Login instead:
```sql
CREATE LOGIN fuska_user WITH PASSWORD = 'Fuska@2026', DEFAULT_DATABASE = fuska_house_db;
USE fuska_house_db;
CREATE USER fuska_user FOR LOGIN fuska_user;
ALTER ROLE db_owner ADD MEMBER fuska_user;
```

---

## BCrypt Seed Password Mismatch

**Problem:** `init.sql` had hardcoded BCrypt hashes that didn't match `admin123`/`cashier123`/`kitchen123`.

**Root Cause:** The hashes in the seed SQL were generated with an unknown password.

**Fix:** Added `DataInitializer.java` — an `ApplicationRunner` that calls `passwordEncoder.encode()` on the known passwords and updates the DB on every startup:
```java
private void resetPassword(String username, String password) {
    userRepository.findByUsername(username).ifPresent(user -> {
        user.setPasswordHash(passwordEncoder.encode(password));
        userRepository.save(user);
    });
}
```

> **Note:** This runs every startup. It's safe (idempotent) but slightly slow. For production, remove this after first run and use a proper migration tool.

---

## Angular TS2729 — Property Before Init

**Problem:** `currentUser = this.authService.getCurrentUser()` at field level fails when `authService` is constructor-injected (not yet initialized when field is evaluated).

**Fix:** Switch to `inject()` pattern (Angular 14+):
```typescript
// Before (broken):
export class PosComponent {
  currentUser = this.authService.getCurrentUser(); // TS2729 error
  constructor(private authService: AuthService) {}
}

// After (fixed):
export class PosComponent {
  private authService = inject(AuthService);
  currentUser = this.authService.getCurrentUser(); // Works!
}
```

---

## Kitchen Board Not Updating

**Problem:** `setInterval(() => this.loadBoard(), 5000)` runs outside Angular's NgZone, so change detection doesn't trigger after HTTP calls complete. Result: board shows data from first load but never updates in UI even though API is called correctly.

**Fix:**
```typescript
constructor(private ngZone: NgZone, private cdr: ChangeDetectorRef) {}

ngOnInit() {
  this.loadBoard();
  this.ngZone.run(() => {
    this.refreshInterval = setInterval(() => this.loadBoard(), 5000);
  });
}

loadBoard() {
  this.api.getKitchenBoard().subscribe({
    next: (board) => {
      this.board = board;
      this.cdr.detectChanges(); // Force re-render
    }
  });
}
```

---

## Angular NG8011 Warning

**Problem:** `<mat-icon>` inside an `@else` block with sibling text node causes Angular content projection warning (NG8011).

**Fix:** Wrap `@else` content in `<ng-container>`:
```html
@else {
  <ng-container>
    <mat-icon>check_circle</mat-icon>
    Place Order
  </ng-container>
}
```

---

## Useful Commands

```powershell
# ---- Backend ----
# Start
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
cd h:\0CODE_LEARNING\Projects\fuska-house\backend
.\mvnw.cmd spring-boot:run

# Compile only (check for errors)
.\mvnw.cmd compile -q

# Build JAR
.\mvnw.cmd package -DskipTests

# ---- Frontend ----
cd h:\0CODE_LEARNING\Projects\fuska-house\frontend
npx ng serve                   # Dev server :4200
npx ng build                   # Production build → dist/
npx ng build --configuration production

# ---- Database ----
# Connect
sqlcmd -S localhost,1433 -U fuska_user -P "Fuska@2026" -d fuska_house_db

# Quick queries
sqlcmd -S localhost,1433 -U fuska_user -P "Fuska@2026" -d fuska_house_db -Q "SELECT * FROM users;"
sqlcmd -S localhost,1433 -U fuska_user -P "Fuska@2026" -d fuska_house_db -Q "SELECT token_number, status FROM tokens ORDER BY id DESC;"
sqlcmd -S localhost,1433 -U fuska_user -P "Fuska@2026" -d fuska_house_db -Q "SELECT * FROM orders ORDER BY id DESC;"

# Check TCP port
netstat -an | findstr 1433

# Check SQL Server service
Get-Service -Name "MSSQL`$SQLEXPRESS"

# ---- API Tests (PowerShell) ----
$r = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -ContentType "application/json" -Body '{"username":"admin","password":"admin123"}'
$h = @{ Authorization = "Bearer $($r.token)" }

Invoke-RestMethod "http://localhost:8080/api/items/available" -Headers $h
Invoke-RestMethod "http://localhost:8080/api/tokens/board" -Headers $h
Invoke-RestMethod "http://localhost:8080/api/reports/daily" -Headers $h
```

---

## Known Gotchas / Future Dev Notes

| Gotcha | Note |
|--------|------|
| `DataInitializer` resets passwords every boot | Remove or add a "already initialized" check before going to production |
| SQL Express TCP must be enabled | Already done — survives reboots. No action needed unless SQL is reinstalled |
| JWT secret in `application.properties` | Hardcoded for dev. Move to environment variable or Vault for production |
| `spring.jpa.hibernate.ddl-auto=validate` | Schema must match entities exactly. If you add a column, update both the entity and the DB |
| `jjwt 0.12.6` API | Uses new builder-style API. Old tutorial code using `Jwts.parser().setSigningKey()` won't work |
| Angular standalone components | No `NgModules` — each component declares its own `imports[]` array |
| Category names in POS tabs | Derived dynamically from items; if all items in a category are unavailable, the tab still shows |
| Token reset logic | Daily reset runs via `count(tokens where created_at is today)` — server clock dependent |

---

## Database Backup

```powershell
# Backup command (run as admin or from SSMS)
sqlcmd -S localhost,1433 -U fuska_user -P "Fuska@2026" -Q "BACKUP DATABASE fuska_house_db TO DISK='C:\Backup\fuska_house_db.bak' WITH FORMAT;"
```

---

*Last updated: May 2026 — v1.0 complete*
