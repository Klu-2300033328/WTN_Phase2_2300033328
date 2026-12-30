# BookNest API Documentation

All frontend requests enter through **API Gateway (`http://localhost:8080`)**.

## Swagger UI (OpenAPI 3) per Service

| Service | Swagger UI URL | OpenAPI JSON |
|---------|----------------|--------------|
| AuthService | `http://localhost:8081/swagger-ui.html` | `http://localhost:8081/v3/api-docs` |
| UserService | `http://localhost:8082/swagger-ui.html` | `http://localhost:8082/v3/api-docs` |
| BookService | `http://localhost:8083/swagger-ui.html` | `http://localhost:8083/v3/api-docs` |
| IssueService | `http://localhost:8084/swagger-ui.html` | `http://localhost:8084/v3/api-docs` |
| FineService | `http://localhost:8085/swagger-ui.html` | `http://localhost:8085/v3/api-docs` |
| ReservationService | `http://localhost:8086/swagger-ui.html` | `http://localhost:8086/v3/api-docs` |

---

## Routes Exposed Through API Gateway (`http://localhost:8080`)

### AuthService (`/api/auth/**`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/login` | Public | Login (student/librarian/admin) → `{ token, user }` |
| `POST` | `/api/auth/register` | Public | Register new student account → `{ token, user }` |
| `GET` | `/api/auth/validate` | Bearer | Validate JWT → `{ valid, userId, email, role, name }` |

### UserService (`/api/me`, `/api/users/**`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/users/me` | Authenticated | Current user profile |
| `PUT` | `/api/me` | Authenticated | Update own name & department |
| `GET` | `/api/users` | Authenticated | Staff: all users; Student: self |
| `GET` | `/api/users/{id}` | Staff or self | User details by ID |
| `POST` | `/api/users` | Admin | Create student or librarian |
| `PUT` | `/api/users/{id}/active` | Admin | Activate / deactivate account |

### BookService (`/api/books/**`, `/api/categories/**`, `/api/wishlist/**`, `/api/cart/**`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/books` | Public | Search books (`?q=&author=&category=&tag=`) |
| `GET` | `/api/books/{id}` | Public | Book details |
| `GET` | `/api/books/{id}/availability` | Public | Real-time copy availability (Resilience4j) |
| `POST` | `/api/books` | Librarian, Admin | Add book |
| `PUT` | `/api/books/{id}` | Librarian, Admin | Update book |
| `DELETE` | `/api/books/{id}` | Librarian, Admin | Delete book (if no copies issued) |
| `PUT` | `/api/books/rename` | Librarian, Admin | Rename category or author across books |
| `GET` | `/api/categories` | Public | List categories |
| `POST` | `/api/categories` | Librarian, Admin | Create category |
| `PUT` | `/api/categories/{id}` | Librarian, Admin | Update category & sync books |
| `DELETE` | `/api/categories/{id}` | Librarian, Admin | Delete empty category |
| `GET/PUT/DELETE` | `/api/wishlist` (`/{bookId}`) | Authenticated | Manage wishlist |
| `GET/PUT/DELETE` | `/api/cart` (`/{bookId}?qty=&add=`) | Authenticated | Manage cart |

### IssueService (`/api/state`, `/api/loans/**`, `/api/reports`, `/api/settings`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/state` | Anyone | Backward-compatible aggregated state for React |
| `GET` | `/api/loans` | Authenticated | Staff: all loans; Student: own loans |
| `GET` | `/api/loans/book/{bookId}/counts` | Authenticated | Internal counts (`issued`, `reserved`, `requested`) |
| `POST` | `/api/loans` | Student | Request available copy or reserve checked-out book |
| `POST` | `/api/loans/issue` | Librarian, Admin | Direct desk issue to active student |
| `PUT` | `/api/loans/{loanId}` | Librarian, Admin | Approve (`issued`), reject (`rejected`), or return (`returned`) |
| `PUT` | `/api/loans/{loanId}/due` | Librarian, Admin | Extend due date |
| `DELETE` | `/api/loans/{loanId}` | Student (own) / Staff | Cancel pending request or reservation |
| `GET` | `/api/reports` | Librarian, Admin | Comprehensive library analytics & reports |
| `GET` | `/api/settings` | Public | Current `loanDays` & `finePerDay` |
| `PUT` | `/api/settings` | Admin | Update loan period and fine rate |

### FineService (`/api/fines/**`, `/api/loans/{loanId}/pay-fine`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/fines` | Authenticated | Staff: all fines; Student: own fines |
| `GET` | `/api/fines/summary` | Authenticated | Unpaid, paid, and waived totals |
| `GET` | `/api/fines/student/{userId}` | Staff or self | Fine history for student |
| `GET` | `/api/fines/loan/{loanId}` | Authenticated | Fine record for loan |
| `POST` | `/api/fines/calculate` | Librarian, Admin | Calculate & store overdue fine |
| `PUT` | `/api/fines/{id}/pay` | Librarian, Admin | Mark fine paid |
| `PUT` | `/api/fines/{id}/waive` | Librarian, Admin | Waive fine with reason |
| `PUT` | `/api/loans/{loanId}/pay-fine` | Librarian, Admin | Mark loan fine paid (syncs `loans` table) |

### ReservationService (`/api/reservations/**`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/reservations` | Authenticated | Staff: all reservations; Student: own |
| `GET` | `/api/reservations/book/{bookId}` | Authenticated | Active FIFO reservation queue for book |
| `POST` | `/api/reservations` | Student | Create reservation |
| `PUT` | `/api/reservations/{id}/cancel` | Student (own) / Staff | Cancel active reservation |
| `PUT` | `/api/reservations/{id}/fulfill` | Librarian, Admin | Mark fulfilled on issue |
| `PUT` | `/api/reservations/{id}/reject` | Librarian, Admin | Reject reservation |
