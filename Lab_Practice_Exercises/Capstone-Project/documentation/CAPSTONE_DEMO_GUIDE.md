# Final Capstone Demonstration Guide (12 Points)

1. **Project Introduction**: Full-stack Student Management System built across Spring Boot, Microservices, React, TypeScript, and Angular.
2. **Problem Statement**: Campuses need a secure, scalable platform to manage students, courses, marks, and real-time registration notifications.
3. **Architecture Diagram**: See `ARCHITECTURE.md` (Mermaid diagrams).
4. **Database Design**: Database-per-service scripts in `../database/` (`studentdb`, `coursedb`, `marksdb`).
5. **Frontend Application**: React + Vite (`../frontend/` — built & verified) + Angular Material labs (`../../Day-33-Angular-Material/`).
6. **Backend REST APIs**: CRUD endpoints documented via Swagger UI (`/swagger-ui.html`) on every service.
7. **Microservices Communication**: Eureka (`8761`), API Gateway (`8080`), OpenFeign + LoadBalancer (`student-service` → `course-service` / `marks-service`).
8. **JWT Authentication & RBAC**: `ADMIN`, `FACULTY`, `STUDENT` roles enforced via `SecurityConfig` & `JwtAuthFilter`.
9. **Kafka Integration**: `student-events` producer in `student-service`, consumer + notification log in `marks-service`.
10. **Circuit Breaker**: Resilience4J `@CircuitBreaker(name = "courseService")` with fallback and Actuator state endpoint.
11. **GitHub Repository**: https://github.com/Klu-2300033328/Wipro-first-project.git
12. **Testing & Documentation**: JUnit 5 + Mockito + MockMvc tests (verified green), Postman collection, SQL scripts, and GenAI evaluation report.
