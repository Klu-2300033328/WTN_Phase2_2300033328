# GenAI and Backend / Capstone Evaluation Report

## Exercise 1: Generated REST API Test Cases
| # | Endpoint | Input / Auth | Expected Status |
|---|---|---|---|
| 1 | `POST /api/auth/login` | Valid admin credentials | `200 OK` + JWT token |
| 2 | `GET /api/students` | No Bearer token | `401 Unauthorized` / `403 Forbidden` |
| 3 | `POST /api/students` | `ROLE_STUDENT` token | `403 Forbidden` |
| 4 | `POST /api/students` | Empty `studentName`, marks `120` | `400 Bad Request` + field errors |
| 5 | `POST /api/students` | Duplicate email | `409 Conflict` |
| 6 | `GET /api/students/999` | Missing ID | `404 Not Found` |
| 7 | `DELETE /api/students/1` | `ROLE_ADMIN` token | `204 No Content` |

## Exercise 2: Spring Boot Exception Explanations & Debugging Steps
- **`MethodArgumentNotValidException` (400)**: Caused by `@Valid` constraint failure. Fix by checking `fields` map in JSON response and ensuring DTO matches validation annotations.
- **`DataIntegrityViolationException` (409)**: Usually duplicate unique column (e.g., `email` or `course.code`). Check DB constraint and add pre-check returning `409 Conflict`.
- **`FeignException.ServiceUnavailable` (503)**: Downstream Eureka service is down or unregistered. Verify Eureka dashboard (`:8761`), service name match, and Resilience4J fallback method signature.
- **`SignatureException` / Expired JWT**: Secret mismatch or token expired; verify `app.jwt.secret` (min 256-bit) and re-authenticate.

## Exercise 3: Verified SQL Queries
See `../database/04-sample-queries-verified.sql`.

## Exercise 4: Code Review of `StudentService` & Improvements
- **Strengths**: Constructor injection, clear separation from controller, custom `StudentNotFoundException`.
- **Recommended improvements**:
  1. Introduce Request/Response DTOs to avoid exposing JPA entities directly.
  2. Add `@Transactional(readOnly = true)` on read queries and `@Transactional` on writes.
  3. Add pagination (`Pageable`) for large student lists (`Day-03-JPA-Advanced`).
  4. Replace generic `IllegalArgumentException` with `DuplicateStudentException` (`Day-04-Exception-Handling`).
  5. Emit structured audit logs and Actuator metrics on registration.

## Exercise 5: Backend Mini Project Status
Completed inside `../`: `eureka-server`, `api-gateway`, `student-service`, `course-service`, `marks-service`, `database`, and `documentation`.
