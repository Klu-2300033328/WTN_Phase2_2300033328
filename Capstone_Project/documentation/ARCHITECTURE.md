# BookNest Microservices Architecture

## High-Level Topology

```mermaid
flowchart TB
    FE["React + Vite Frontend\n(localhost:5173)"] -->|/api/**| GW["API Gateway\nSpring Cloud Gateway WebMVC\n(localhost:8080)"]

    GW -->|lb://auth-service| AUTH["AuthService (:8081)\nJWT + BCrypt"]
    GW -->|lb://user-service| USER["UserService (:8082)\nProfiles & Accounts"]
    GW -->|lb://book-service| BOOK["BookService (:8083)\nBooks, Categories, Wishlist, Cart"]
    GW -->|lb://issue-service| ISSUE["IssueService (:8084)\nLoans, Reports, /api/state"]
    GW -->|lb://fine-service| FINE["FineService (:8085)\nFine Calc, Pay, Waive"]
    GW -->|lb://reservation-service| RES["ReservationService (:8086)\nFIFO Queue"]

    AUTH -.-> EUR["Eureka Server\nService Discovery (:8761)"]
    USER -.-> EUR
    BOOK -.-> EUR
    ISSUE -.-> EUR
    FINE -.-> EUR
    RES -.-> EUR
    GW -.-> EUR

    ISSUE -->|"RestClient + Resilience4j"| BOOK
    ISSUE -->|"RestClient + Resilience4j"| USER
    BOOK -->|"RestClient + Resilience4j"| ISSUE

    ISSUE -.->|"Kafka (when KAFKA_ENABLED=true)"| K[("Apache Kafka (:9092)")]
    RES -.-> K
    K -.-> BOOK
    K -.-> FINE
    K -.-> RES

    AUTH --> DB[("MySQL: booknest\n(localhost:3306)")]
    USER --> DB
    BOOK --> DB
    ISSUE --> DB
    FINE --> DB
    RES --> DB
```

## Service Ownership Matrix

| Service | Port | Eureka ID | Database Tables Owned | Responsibilities |
|---------|------|-----------|-----------------------|------------------|
| **eureka-server** | `8761` | `eureka-server` | None | Service registry & health discovery |
| **api-gateway** | `8080` | `api-gateway` | None | Single entry point, CORS, routing, Resilience4j fallback (`/fallback/{service}`) |
| **auth-service** | `8081` | `auth-service` | `users` (auth read/register) | Login, student registration, BCrypt hashing, HS256 JWT issuance & validation |
| **user-service** | `8082` | `user-service` | `users` (profile/management) | Profile view/update, admin create/activate/deactivate accounts |
| **book-service** | `8083` | `book-service` | `books`, `categories`, `wishlist`, `cart` | Book & category CRUD, search, availability check, wishlist & cart |
| **issue-service** | `8084` | `issue-service` | `loans`, `settings` | Borrow/reserve, direct desk issue, approve/reject/return, due dates, reports, `/api/state` aggregator |
| **fine-service** | `8085` | `fine-service` | `fines` (+ syncs `loans.fine_paid`) | Fine calculation, student fine history, mark paid, waive fine |
| **reservation-service** | `8086` | `reservation-service` | `reservations` | FIFO reservation queue, cancel, fulfill, reject, ready promotion |

## Inter-Service Security Flow
1. User authenticates via `POST /api/auth/login` or `POST /api/auth/register` through API Gateway → `auth-service`.
2. `auth-service` issues an **HS256 JWT** signed with `${JWT_SECRET}` containing claims: `sub` (user ID), `role` (`student` / `librarian` / `admin`), `email`.
3. React stores the token and sends `Authorization: Bearer <token>` on every API call to `api-gateway:8080`.
4. Each microservice validates the JWT statelessly and enforces role guards via `@PreAuthorize`.
5. `issue-service` and `book-service` forward the `Authorization` header on internal `RestClient` calls.

## Apache Kafka Event Topics
*(Enabled when `KAFKA_ENABLED=true` and Kafka broker runs on `localhost:9092`.)*

| Topic | Producer | Consumers | Purpose |
|-------|----------|-----------|---------|
| `booknest.book.issued` | `issue-service` | `book-service` | Audit/sync availability updates |
| `booknest.book.returned` | `issue-service` | `book-service`, `fine-service`, `reservation-service` | Calculate overdue fine & promote next queued reservation to `READY` |
| `booknest.book.overdue` | `issue-service` (future scheduler/trigger) | `fine-service` | Sync accruing overdue fines |
| `booknest.book.reserved` | `issue-service`, `reservation-service` | Notification/audit consumers | Reservation placed event |
| `booknest.reservation.cancelled` | `reservation-service` | Audit consumers | Reservation cancelled event |

## Resilience4j Circuit Breakers
- **API Gateway:** Wraps every downstream route (`authServiceCB`, `userServiceCB`, `bookServiceCB`, `issueServiceCB`, `fineServiceCB`, `reservationServiceCB`) and forwards tripped requests to `/fallback/{service}` (HTTP 503 JSON).
- **BookService:** Protects `GET /api/books/{id}/availability` call to `issue-service`; degrades gracefully with `degraded: true`.
- **IssueService:** Protects `RestClient` calls to `book-service` and `user-service` during state aggregation and reports.

## Backward-Compatible Data Strategy
- The original `booknest` MySQL database is preserved untouched (`ddl-auto=none` by default on all microservices).
- `database/V1__baseline_existing_schema.sql`, `V2__add_categories_fines_reservations.sql`, and `V3__seed_missing_categories.sql` are idempotent and non-destructive.
- `auth-service` and `user-service` intentionally share `booknest.users` so existing user accounts and passwords keep working immediately without duplicate tables or data loss.
