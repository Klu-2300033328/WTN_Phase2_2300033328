# Day 07 — Introduction to Microservices (Monolith Analysis)

## Exercise 1: Monolithic Student Management Modules
See `student-management/` (and `Day-03-JPA-Advanced/` for relationships) containing:
- **Student Module** (`Student`, `StudentRepository`, `StudentController`)
- **Course Module** (`Course`, `CourseRepository`)
- **Marks Module** (marks/GPA tracking inside `Student`)
- **Department Module** (`Department`, `DepartmentRepository`)

## Exercise 2: Module Dependencies
- Student depends on Department (Many-to-One) and Address (One-to-One)
- Student depends on Course (Many-to-Many via `student_courses`)
- Marks depend on both Student and Course

## Exercise 3: Monolithic Architecture Diagram
```mermaid
flowchart TB
    Client["Browser / Postman"] --> App["Single Spring Boot Monolith (Port 8080)"]
    subgraph App
        S["Student Module"] --> D["Department Module"]
        S --> C["Course Module"]
        M["Marks Module"] --> S
        M --> C
    end
    App --> DB[("Single Database: studentdb")]
```

## Exercise 4: Monolithic vs Microservices Comparison
| Aspect | Monolithic Architecture | Microservices Architecture |
|---|---|---|
| Deployment | Single JAR/WAR | Independent services (`8081`, `8082`, `8083`) |
| Database | Shared `studentdb` | Database per service (`studentdb`, `coursedb`, `marksdb`) |
| Scaling | Scale entire app | Scale only hot service |
| Fault Isolation | One crash can impact all | Isolated with Resilience4J Circuit Breaker |
| Complexity | Low initially | Requires Eureka, Gateway, Kafka, tracing |
