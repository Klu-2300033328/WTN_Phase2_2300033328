# Wipro TalentNext — Full-Stack Practice & Capstone Repository

Complete day-wise implementation of every hands-on lab exercise and the end-to-end Capstone Project from the **Wipro TalentNext Day-wise Lab Practice Exercises** curriculum.

## Repository Structure (`WTN-FullStack-Practice` format)

```text
Wipro-first-project/
├── Day-01-Spring-REST/                    # Spring REST API Fundamentals + Postman collection
├── Day-02-Spring-Data-JPA/                # MySQL studentdb + H2 profile + custom repo methods
├── Day-03-JPA-Advanced/                   # Pagination, sorting, 1:1 / 1:N / M:N + JPQL queries
├── Day-04-Exception-Handling/             # Custom exceptions, @ControllerAdvice, @Valid
├── Day-05-Spring-Testing/                 # JUnit 5, Mockito & MockMvc integration tests (11 passing)
├── Day-06-OpenAPI-Swagger/                # Springdoc OpenAPI 3.0 & Swagger UI
├── Day-07-Monolith-Intro/                 # Monolith modules, dependencies & comparison
├── Day-08-Microservices-Split/            # Student (8081), Course (8082), Marks (8083)
├── Day-09-Eureka-OpenFeign/               # Eureka Discovery + LoadBalancer + OpenFeign
├── Day-10-Spring-Cloud-Gateway/           # API Gateway routing & discovery comparison
├── Day-11-Resilience4J-CircuitBreaker/    # Circuit breaker, fallback & states
├── Day-12-Apache-Kafka/                   # student-events producer/consumer workflow
├── Day-13-GenAI-Backend-Evaluation/       # GenAI test cases, debugging, SQL & code review
├── Day-14-React-Setup/                    # Vite + React setup & Welcome component
├── Day-15-React-Components/               # Header, Footer, StudentCard composition
├── Day-16-React-Props-State/              # Props, Counter, MarksCalculator, Search
├── Day-17-React-Events-Refs-Lifecycle/    # Events, useRef, Class Lifecycle vs useEffect
├── Day-18-React-Forms/                    # Controlled & uncontrolled forms + validation
├── Day-19-React-HOC-RenderProps/          # withLogger HOC, Render Props & comparison
├── Day-20-React-Context-Router/           # React Router, AuthContext & ProtectedRoute
├── Day-21-Routing-And-NodeJS/             # Nested/dynamic routes + runnable Node.js demos
├── Day-22-React-Backend-Integration/      # Axios JWT CRUD connected to Spring Boot APIs
├── Day-24-TypeScript/                     # TS basics, Student class, inheritance, interfaces
├── Day-25-Angular-CLI/                    # Angular standalone Header/Footer/Home/Student
├── Day-26-Angular-DataBinding/            # Interpolation, property, event & ngModel binding
├── Day-27-Angular-Directives-Pipes/       # @if/@for/@switch, ngClass/ngStyle, built-in pipes
├── Day-28-Angular-Component-Communication/# @Input, @Output, EventEmitter, StudentCard
├── Day-29-Angular-Lifecycle/              # All 8 Angular lifecycle hooks with tracing
├── Day-30-Angular-Services-DI/            # StudentService CRUD & Dependency Injection
├── Day-31-Angular-Routing-HTTP/           # Routes + HttpClient + loading/error handling
├── Day-32-Angular-Forms/                  # Template-driven & Reactive forms + validations
├── Day-33-Angular-Material/               # MatToolbar, MatSidenav, MatTable, Paginator, Dialog
├── Capstone-Project/                      # Full microservices + React frontend + DB + Docs
│   ├── eureka-server/                     # Port 8761
│   ├── api-gateway/                       # Port 8080
│   ├── student-service/                   # Port 8081 (JWT + RBAC + Feign + R4J + Kafka)
│   ├── course-service/                    # Port 8082
│   ├── marks-service/                     # Port 8083 (Kafka consumer + notifications)
│   ├── frontend/                          # React + Vite app (Port 5173)
│   ├── database/                          # MySQL SQL scripts + docker-compose.yml
│   └── documentation/                     # Architecture Mermaid, Postman, GenAI, Demo Guide
└── student-management/                    # Original monolithic app with session login UI
```

## Verified Status
- **Backend Labs (`Day-01` – `Day-06`)**: Compiled cleanly (`exit 0`); `Day-05-Spring-Testing` passed **11/11 tests** (`StudentServiceTest` + `StudentControllerIntegrationTest` MockMvc).
- **Capstone Microservices (`eureka-server`, `api-gateway`, `student-service`, `course-service`, `marks-service`)**: All 5 compiled and passed unit tests (`exit 0`).
- **React Capstone & Labs (`Capstone-Project/frontend`)**: `npm install` + `vite build` succeeded cleanly (`561ms`).
- **Node.js Demos (`Day-21-Routing-And-NodeJS/node-demos`)**: Verified `buffers-streams-fs.js` execution.
- **TypeScript Labs (`Day-24-TypeScript`)**: `tsc` compiled and both `basics.js` & `student-oop.js` executed cleanly.
