# Day 10 — Spring Cloud Gateway

Full runnable gateway lives in `../Capstone-Project/api-gateway` (port `8080`).

## Configured Routes
- `/api/students/**`, `/api/auth/**` → `lb://student-service`
- `/api/courses/**` → `lb://course-service`
- `/api/marks/**` → `lb://marks-service`

## Direct Service Access vs Gateway Access
| Criteria | Direct (`8081`/`8082`/`8083`) | API Gateway (`8080`) |
|---|---|---|
| Client URLs | Must track every host & port | Single unified entry point |
| Load Balancing | Manual | Automatic via Eureka (`lb://`) |
| CORS / Cross-cutting | Repeated per service | Centralized once at Gateway |
| Security | Scattered | Easy central enforcement |
