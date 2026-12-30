# Capstone Project — Student Management Microservices

## Folder Structure
- `eureka-server/` — Netflix Eureka Discovery Server (`8761`)
- `api-gateway/` — Spring Cloud Gateway (`8080`)
- `student-service/` — Student CRUD, JWT + RBAC, OpenFeign, Resilience4J, Kafka Producer, Swagger, Tests (`8081`)
- `course-service/` — Course CRUD, Swagger, Tests (`8082`)
- `marks-service/` — Marks CRUD, Kafka Consumer + Notifications, Swagger, Tests (`8083`)
- `frontend/` — React + Vite + React Router + Axios + JWT + Labs Hub (`5173`)
- `database/` — MySQL scripts (`studentdb`, `coursedb`, `marksdb`), verified queries, `docker-compose.yml`
- `documentation/` — Architecture diagrams, Postman collection, GenAI evaluation, Demo guide

## Demo Accounts
- **ADMIN**: `admin@campus.edu` / `admin123`
- **FACULTY**: `faculty@campus.edu` / `faculty123`
- **STUDENT**: `student@campus.edu` / `student123`
