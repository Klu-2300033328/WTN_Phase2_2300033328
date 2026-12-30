# BookNest — Phase 1 Project Analysis Report

**Generated:** 2026-12-26  
**Project Root:** `c:\Users\Khaja Shareef\OneDrive\Desktop\Wipro cp`

---

## 1. Environment & Runtime Inspection

| Component | Detected Status | Notes |
|-----------|----------------|-------|
| **Java** | JDK `25.0.4.1` LTS | Bytecode target `21` compiles & runs cleanly |
| **Maven** | Apache Maven `3.10.3` | Available on PATH |
| **Node.js** | `v26.15.0` (`npm.cmd`) | `npm.ps1` blocked by PowerShell execution policy; use `npm.cmd` |
| **MySQL (`localhost:3306`)** | **Running** (`TcpTestSucceeded: True`) | Database `booknest` preserved untouched |
| **Apache Kafka (`localhost:9092`)** | **Not running / Not installed** (`False`) | Integration implemented with `KAFKA_ENABLED` toggle (`false` default) |
| **Docker** | **Not installed** | Optional `docker-compose.yml` provided for Kafka |
| **Port `8080`** | **Free** (`False`) | Assigned to `api-gateway` |

### Compatible Framework Baseline
Existing `backend/pom.xml` uses **Spring Boot `4.2.1`**. Matching official compatibility:
- **Spring Boot:** `4.2.1`
- **Spring Cloud:** `2026.0.1` (*Paddington*)
- **Springdoc OpenAPI:** `3.2.1` (`springdoc-openapi-starter-webmvc-ui`)
- **Resilience4j:** Managed via `spring-cloud-starter-circuitbreaker-resilience4j` (BOM `2026.0.1`)
- **Apache Kafka:** `spring-kafka` (managed by Spring Boot `4.2.1`)
- **Testing:** JUnit 5 + Mockito 5 (`spring-boot-starter-test`, Java 25 compatible)

---

## 2. Existing Frontend Analysis (`frontend/booknest/`)

- **Stack:** React `18.3.1`, React Router DOM `6.28.0`, Vite `6.0.0`.
- **Proxy:** `vite.config.js` forwards `/api` → `http://localhost:8080`.
- **Visual Design:** Warm cream/orange theme (`styles.css`), preserved untouched.
- **Files:**
  - `src/services/api.js` — Fetch wrapper attaching `Authorization: Bearer <token>`, timeout handling, field-level error parsing, local-date `day()`, `dueMeta()`, `exportCsv()`.
  - `src/context/AuthContext.jsx` — Central state loaded from `GET /api/state`, typed toast notifications, auth actions, CRUD & loan actions.
  - `src/components/ErrorBoundary.jsx` — Runtime render error fallback UI.
  - `src/components/ui.jsx` — `StatusBadge`, `DueBadge`, `FieldError`, `AlertBanner`, `Toast`, `ConfirmDialog`, `Stats`, `Table`, `Cover`, `Catalogue` (search/filter/sort/availability/borrow).
  - `src/layouts/Layouts.jsx` — `PublicLayout` (navbar, category dropdown, search, cart drawer) & `Portal` (role-based sidebar with live badge counts).
  - `src/pages/public.jsx` — `Home`, `Auth` (login/register), `Details`, `Explore`, `Wishlist`, `Sellers`, `About`, `Contact`, `Forgot`, `NotFound`.
  - `src/pages/portal.jsx` — Dashboards, `BooksManager`, `CategoryManager`, `AuthorManager`, `IssueBooksPage`, `TransactionsPage`, `FinesPage`, `UsersManager`, `ProfilePage`, `SettingsPage`.
  - `src/pages/reports.jsx` — `LibraryReports` (KPIs, bar charts, category utilization, overdue defaulters, CSV export, print).

### Frontend API Contract (Must Be Preserved 100%)

| Method | Path | Role | Expected Response |
|--------|------|------|-------------------|
| `GET` | `/api/state` | Anyone | `{ user, books, categories, loans, users, settings, wishlist, cart }` |
| `POST` | `/api/auth/login` | Public | `{ token, user }` |
| `POST` | `/api/auth/register` | Public | `{ token, user }` |
| `PUT` | `/api/me` | Authenticated | Updated `User` |
| `POST` | `/api/users` | Admin | Created `User` |
| `PUT` | `/api/users/{id}/active` | Admin | Updated `User` |
| `POST` | `/api/books` | Librarian, Admin | Created `Book` |
| `PUT` | `/api/books/{id}` | Librarian, Admin | Updated `Book` |
| `DELETE` | `/api/books/{id}` | Librarian, Admin | `200 OK` |
| `PUT` | `/api/books/rename` | Librarian, Admin | `200 OK` |
| `GET/POST/PUT/DELETE` | `/api/categories` (`/{id}`) | Staff (writes) | `Category` list / entity |
| `POST` | `/api/loans` | Student | Created `Loan` (`requested` or `reserved`) |
| `POST` | `/api/loans/issue` | Librarian, Admin | Created/promoted `Loan` (`issued`) |
| `PUT` | `/api/loans/{loanId}` | Librarian, Admin | Updated `Loan` (`issued`/`rejected`/`returned`) |
| `PUT` | `/api/loans/{loanId}/due` | Librarian, Admin | Updated `Loan` |
| `PUT` | `/api/loans/{loanId}/pay-fine` | Librarian, Admin | Updated `Loan` |
| `DELETE` | `/api/loans/{loanId}` | Student (own) / Staff | `200 OK` |
| `GET` | `/api/reports` | Librarian, Admin | `{ summary, categoryBreakdown, popularBooks, overdueLoans }` |
| `PUT` | `/api/settings` | Admin | Updated `Settings` |
| `PUT/DELETE` | `/api/wishlist/{bookId}` | Authenticated | `200 OK` |
| `PUT` | `/api/cart/{bookId}?qty=&add=` | Authenticated | `200 OK` |
| `DELETE` | `/api/cart` | Authenticated | `200 OK` |

---

## 3. Existing Backend Analysis (`backend/src/main/java/com/booknest/`)

Current backend is a clean Spring Boot `4.2.1` monolith (21 Java files):
- **Controllers:** `AuthController`, `LibraryController`
- **Entities:** `User`, `Book`, `Category`, `Loan`, `Settings`, `WishlistItem`, `CartItem`
- **Repositories:** `Users`, `Books`, `Categories`, `Loans`, `SettingsRepo`, `Wishlist`, `Carts`
- **Security & Errors:** `SecurityConfig` (HS256 JWT Resource Server, BCrypt, role guards), `ApiErrors` (`@RestControllerAdvice`)
- **Utilities / Seeding:** `ListConverter`, `DemoData`

### Existing Database Tables & Relationships (`booknest`)
- `users` (`id`, `email` UNIQUE, `password_hash`, `name`, `role`, `active`, `student_id`, `department`)
- `books` (`id`, `title`, `subtitle`, `author`, `category`, `isbn`, `language`, `publication_year`, `rating`, `reviews`, `short_reviews`, `price`, `mrp`, `copies`, `badge`, `cover`, `theme`, `seller`, `description`, `gallery`, `tags`)
- `categories` (`id`, `name` UNIQUE, `description`)
- `loans` (`id`, `book_id`, `user_id`, `status`, `loan_date`, `due`, `returned`, `fine_paid`, `fine_paid_date`)
- `settings` (`id`, `loan_days`, `fine_per_day`)
- `cart` (`id`, `user_id`, `book_id`, `qty`, UNIQUE(`user_id`, `book_id`))
- `wishlist` (`id`, `user_id`, `book_id`, UNIQUE(`user_id`, `book_id`))

*(Logical relationships by `book_id` / `user_id`; adding non-destructive Flyway migrations for `fines` and `reservations` tables plus indexes & safe `categories` seed.)*

---

## 4. Feature Gap Analysis vs Microservices Requirements

| Feature / Requirement | Existing Monolith | Target Microservices State |
|-----------------------|-------------------|----------------------------|
| Student & Librarian Auth + JWT | Implemented | Extracted to `auth-service` (`:8081`) + `/api/auth/validate` |
| User Profile & Management | Mixed in `AuthController` | Extracted to `user-service` (`:8082`) |
| Book & Category Management | Implemented | Extracted to `book-service` (`:8083`) + search endpoint |
| Book Search & Availability | Computed in `/api/state` | `GET /api/books` & `GET /api/books/{id}/availability` (Resilience4j) |
| Book Issue & Return Management | Implemented | Extracted to `issue-service` (`:8084`) + Kafka events + `/api/state` aggregator |
| Due Date & Fine Calculation | Transient calculation on `Loan` | Dedicated `fine-service` (`:8085`) + persistent `fines` table + pay/waive |
| Reservation Management | Stored in `loans` table | Dedicated `reservation-service` (`:8086`) + persistent `reservations` table + FIFO queue |
| Library Reports | Implemented in `LibraryController` | Served by `issue-service` aggregating data from sibling services |
| Eureka Service Discovery | Missing | `eureka-server` (`:8761`) |
| Spring Cloud Gateway | Missing | `api-gateway` (`:8080`) routing all `/api/**` + CORS + fallbacks |
| Resilience4j Circuit Breakers | Missing | Added in `api-gateway`, `book-service`, and `issue-service` |
| Apache Kafka Events | Missing | Producer/consumer code across `issue`, `fine`, `reservation`, `book` services (`KAFKA_ENABLED` flag) |
| OpenAPI / Swagger Docs | Missing | `springdoc-openapi-starter-webmvc-ui:3.2.1` on all services |
| JUnit & Mockito Tests | Missing | Unit & controller tests across all 6 domain microservices |
| Database Migrations | `ddl-auto=update` only | Versioned SQL scripts in `database/` + non-destructive `ddl-auto=validate/none` option |
| Environment Variables | Hardcoded DB password in monolith | `${DB_URL}`, `${DB_USER}`, `${DB_PASSWORD}`, `${JWT_SECRET}` everywhere in new services |

---

## 5. Planned Non-Destructive Migration Strategy

1. **Backup** existing `backend/src`, `backend/pom.xml`, and `frontend/booknest/vite.config.js` into `backend-backup/` (leaving the original `backend/` monolith untouched and runnable!).
2. Create **8 independent Spring Boot Maven modules** under `backend/`:
   - `eureka-server` (`8761`)
   - `api-gateway` (`8080`)
   - `auth-service` (`8081`)
   - `user-service` (`8082`)
   - `book-service` (`8083`)
   - `issue-service` (`8084`)
   - `fine-service` (`8085`)
   - `reservation-service` (`8086`)
3. Preserve all existing `booknest` MySQL tables & records; add idempotent SQL scripts in `database/` creating `categories`, `fines`, and `reservations` tables and helpful indexes.
4. Keep the React + Vite frontend design intact and confirm Vite proxies seamlessly to `api-gateway:8080` preserving every existing API contract.
5. Build and run JUnit + Mockito test suites across services, verify compilation, and document exact Windows startup steps + test status transparently.
