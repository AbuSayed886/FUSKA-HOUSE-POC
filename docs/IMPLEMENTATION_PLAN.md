# Fuska House — Implementation Plan

**Project:** Fuska House QSR POS & Token Management System  
**Version:** 1.0 (MVP)  
**Status:** ✅ COMPLETED  
**Stack:** Angular 19 · Spring Boot 3.5 · SQL Server Express  

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────┐
│           Angular Frontend  (localhost:4200)          │
│   Login → POS / Kitchen / Admin (role-based route)   │
│   JWT stored in localStorage · HTTP interceptor      │
└───────────────────────┬──────────────────────────────┘
                        │ REST API + Bearer JWT
                        ▼
┌──────────────────────────────────────────────────────┐
│         Spring Boot API  (localhost:8080)             │
│   SecurityConfig → JwtFilter → Controllers           │
│   Controllers → Services → Repositories → Entities  │
└───────────────────────┬──────────────────────────────┘
                        │ JPA / Hibernate
                        ▼
┌──────────────────────────────────────────────────────┐
│      SQL Server Express  (localhost:1433)             │
│      Database: fuska_house_db                        │
│      User: fuska_user (SQL Authentication)           │
└──────────────────────────────────────────────────────┘
```

---

## Database Design (ER Diagram)

```mermaid
erDiagram
    roles ||--o{ users : "assigned_to"
    users ||--o{ orders : "creates"
    categories ||--o{ items : "contains"
    orders ||--o{ order_items : "has"
    items ||--o{ order_items : "included_in"
    orders ||--|| tokens : "generates"
    orders ||--|| payments : "has"

    roles { bigint id PK; varchar role_name }
    users { bigint id PK; varchar username; varchar password_hash; varchar full_name; bigint role_id FK; bit is_active }
    categories { bigint id PK; varchar category_name; bit is_active }
    items { bigint id PK; varchar item_name; bigint category_id FK; decimal price; bit is_available }
    orders { bigint id PK; varchar token_number; bigint cashier_id FK; decimal total_amount; varchar order_status; datetime order_date }
    order_items { bigint id PK; bigint order_id FK; bigint item_id FK; int quantity; decimal unit_price; decimal subtotal }
    tokens { bigint id PK; varchar token_number; bigint order_id FK; varchar status; datetime created_at; datetime updated_at }
    payments { bigint id PK; bigint order_id FK; decimal amount; varchar payment_method; varchar payment_status; datetime paid_at }
```

---

## Project Folder Structure

```
fuska-house/
├── backend/                              # Spring Boot 3.5 Maven project
│   ├── mvnw / mvnw.cmd                   # Maven wrapper (no global install needed)
│   ├── pom.xml                           # Dependencies: JPA, Security, JWT, MSSQL, Lombok
│   └── src/main/java/com/fuskahouse/
│       ├── FuskaHouseBackendApplication  # Entry point
│       ├── config/
│       │   ├── SecurityConfig            # JWT filter chain, CORS, role-based auth
│       │   ├── DataInitializer           # Seeds/resets passwords on startup
│       │   └── AppConfig                 # PasswordEncoder, AuthManager beans
│       ├── security/
│       │   ├── JwtTokenProvider          # Generate & validate JWT (HS512)
│       │   ├── JwtAuthenticationFilter   # Per-request JWT extraction
│       │   └── CustomUserDetailsService  # Load user from DB for Spring Security
│       ├── controller/
│       │   ├── AuthController            # POST /login, GET /me
│       │   ├── ItemController            # CRUD items
│       │   ├── CategoryController        # CRUD categories
│       │   ├── OrderController           # POST order, GET today's orders
│       │   ├── TokenController           # GET board, PUT status
│       │   ├── ReportController          # GET daily report
│       │   └── UserController            # CRUD users (admin only)
│       ├── service/
│       │   ├── AuthService               # Login logic
│       │   ├── ItemService               # Item availability logic
│       │   ├── CategoryService
│       │   ├── OrderService              # Token generation (F001...), total calc
│       │   ├── TokenService              # Status transitions, FIFO board
│       │   ├── ReportService             # Aggregate queries → report DTOs
│       │   └── UserService               # User CRUD, password encoding
│       ├── repository/                   # Spring Data JPA interfaces + custom JPQL
│       ├── entity/                       # 8 JPA entities (mapped to DB tables)
│       ├── dto/                          # Request/Response DTOs
│       ├── exception/                    # GlobalExceptionHandler + custom exceptions
│       └── util/HashGen.java             # (Dev utility) BCrypt hash generator
│   └── src/main/resources/
│       ├── application.properties        # DB connection, JWT config, CORS
│       └── init.sql                      # DDL + seed data
│
├── frontend/                             # Angular 19 Standalone project
│   └── src/app/
│       ├── core/
│       │   ├── models.ts                 # TypeScript interfaces (mirrors DTOs)
│       │   ├── auth.service.ts           # JWT storage, login/logout, user state
│       │   ├── api.service.ts            # All HTTP calls to backend
│       │   ├── auth.interceptor.ts       # Attach Bearer token to every request
│       │   └── auth.guard.ts             # authGuard + roleGuard
│       ├── features/
│       │   ├── auth/login.component.ts   # Dark glassmorphism login + demo buttons
│       │   ├── pos/
│       │   │   ├── pos.component.ts      # Item grid, cart, payment, place order
│       │   │   └── receipt-dialog.ts     # Token number receipt popup
│       │   ├── kitchen/
│       │   │   └── kitchen.component.ts  # 3-col board, NgZone auto-refresh
│       │   └── admin/
│       │       ├── admin.component.ts    # Sidebar shell + router-outlet
│       │       ├── dashboard.component.ts
│       │       ├── menu-management.component.ts
│       │       ├── user-management.component.ts
│       │       └── reports.component.ts
│       ├── app.ts                        # Root component (router-outlet only)
│       ├── app.routes.ts                 # Lazy-loaded role-guarded routes
│       └── app.config.ts                 # provideRouter + provideHttpClient + interceptors
│   └── src/
│       ├── styles.scss                   # Dark orange theme, CSS variables, animations
│       └── index.html                    # Inter font, Material Icons
│
└── docs/
    ├── BRD.md                            # Business Requirements Document
    ├── SRS.md                            # Software Requirements Specification
    ├── API_DOCUMENTATION.md              # REST API reference
    ├── USER_GUIDE.md                     # Login credentials + usage guide
    ├── IMPLEMENTATION_PLAN.md            # This document
    ├── TASK.md                           # Build task tracker
    └── SCRATCHPAD.md                     # Dev notes & decisions log
```

---

## Phase Breakdown

### Phase 1 — Foundation ✅
| Step | What | Key Decisions |
|------|------|---------------|
| 1 | Verify environment (Java 21, Node 24, SQL Express) | Used Maven Wrapper (`mvnw`) — no global Maven install needed |
| 2 | Create `fuska_house_db` SQL Server database | Windows Auth initially; later switched to SQL Auth |
| 3 | Run `init.sql` — DDL + seed data | 8 tables, indexes, 3 roles, 3 users, 4 categories, 10 items |
| 4 | Scaffold Spring Boot 3.5 via Spring Initializr | `com.fuskahouse` base package |
| 5 | Configure `pom.xml` | Added: `mssql-jdbc`, `jjwt 0.12.6`, `spring-security`, `lombok` |
| 6 | Implement all 8 JPA Entities | `@ManyToOne`, `@OneToMany`, `@PrePersist` for timestamps |
| 7 | Implement Spring Data JPA Repositories | Custom JPQL for daily token count, sales aggregation |
| 8 | Implement DTOs | Separate request/response DTOs for all endpoints |
| 9 | Implement JWT Security | `JwtTokenProvider` (HS512), `JwtAuthFilter`, `SecurityConfig` |
| 10 | Implement all 7 Services | Business rules, token generation (`F001`), status transitions |
| 11 | Implement all 7 Controllers | Role annotations (`@PreAuthorize`) |
| 12 | Add `DataInitializer` | Re-hashes seed passwords on startup → fixes BCrypt mismatch |

### Phase 2 — Angular Frontend ✅
| Step | What | Key Decisions |
|------|------|---------------|
| 13 | Scaffold Angular 19 (`npx @angular/cli@latest new`) | Standalone components, SCSS, no SSR |
| 14 | Add Angular Material (`npx ng add @angular/material`) | Orange theme, Material 3, dark mode |
| 15 | Add `@angular/animations` package | Required by Material components |
| 16 | Create `core/` layer | Models, AuthService, ApiService, Interceptor, Guards |
| 17 | Configure `app.config.ts` | `provideHttpClient(withInterceptors([authInterceptor]))`, `provideAnimations()` |
| 18 | Configure `app.routes.ts` | Lazy loaded, `authGuard` + `roleGuard` on all protected routes |
| 19 | Build Login component | Dark glassmorphism, demo account buttons, role-based redirect |
| 20 | Build POS component | Category tabs, item grid, cart panel, payment selector, order placement |
| 21 | Build Receipt dialog | Large token display, print support |
| 22 | Build Kitchen component | 3-col Kanban, `NgZone.run()` for interval, `ChangeDetectorRef.detectChanges()` |
| 23 | Build Admin shell | Sidebar nav, child route outlet |
| 24 | Build Dashboard | Stat cards, top items, payment summary |
| 25 | Build Menu Management | Category add, item CRUD, availability toggle |
| 26 | Build User Management | Create user, toggle active status |
| 27 | Build Reports | Date picker, daily sales table |
| 28 | Global styles | Dark theme CSS vars, brand colors, animations, POS touch targets |

### Phase 3 — Integration & Fixes ✅
| Step | Issue | Fix |
|------|-------|-----|
| 29 | SQL Server TCP not enabled | Elevated registry edit → TCP/IP on port 1433, SQL Express restarted |
| 30 | Windows Auth incompatible (no native DLL) | Created `fuska_user` SQL login, switched to SQL Authentication |
| 31 | Login → 401 Unauthorized | Added `DataInitializer` to re-BCrypt seed passwords on startup |
| 32 | Kitchen board always empty | Wrapped `setInterval` in `NgZone.run()` + `ChangeDetectorRef.detectChanges()` |
| 33 | Angular NG8011 warning | Wrapped `@else` content in `<ng-container>` |
| 34 | TS2729 — property before init | Switched to `inject()` pattern for `AuthService` in POS and Admin |

---

## Key Technical Decisions

| Decision | Why |
|----------|-----|
| Maven Wrapper (`mvnw`) | No global Maven installation required |
| `jjwt 0.12.6` (not older) | Newer API, no deprecated classes |
| SQL Authentication instead of Windows Auth | JDBC driver can't use shared memory; TCP requires admin to enable |
| `DataInitializer` component | Seed SQL had BCrypt hashes for unknown passwords; initializer re-hashes known passwords on boot |
| Standalone Angular components | Modern Angular 19 — no NgModules, simpler dependency injection |
| `inject()` over constructor injection | Required for field initializers that reference injected services |
| `NgZone.run()` in KitchenComponent | `setInterval` runs outside Angular zone → UI never updates without this |
| `ChangeDetectorRef.detectChanges()` | Forces Angular to re-render after async HTTP call inside interval |
| Lazy-loaded route chunks | Smaller initial bundle; role-specific code only loads when needed |

---

## Seed Data

### Credentials
| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin123` |
| Cashier | `cashier1` | `cashier123` |
| Kitchen | `kitchen1` | `kitchen123` |

### Menu
| Category | Items |
|----------|-------|
| Fuska | Fuska ৳30, Doi Fuska ৳40, Special Fuska ৳50 |
| Chotpoti | Chotpoti ৳35, Special Chotpoti ৳45 |
| Drinks | Borhani ৳25, Lemon Soda ৳20, Water ৳15 |
| Extras | Extra Doi ৳10, Extra Muri ৳5 |

---

## Future Enhancements (v2.0)

- Customer-facing token display screen (large TV board)
- QR code self-ordering
- Inventory / stock tracking
- Multi-branch support
- PDF/Excel report export
- SMS/WhatsApp token notifications
- Online payment gateway (SSLCommerz)
- Mobile app for order tracking
