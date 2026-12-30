# Day 01 — Spring REST API Fundamentals

## Exercises Covered
- **Exercise 1**: Created Spring Boot Student Management REST API with:
  - `Student` class: `studentId`, `studentName`, `department`, `email`, `marks`
  - `StudentController` with endpoints:
    - `GET /students`
    - `GET /students/{id}`
    - `POST /students`
    - `PUT /students/{id}`
    - `DELETE /students/{id}`
- **Exercise 2**: Postman collection included (`postman_collection.json`) to test all CRUD operations.

## Run
```bash
mvn spring-boot:run
```
Test at `http://localhost:8080/students`.
