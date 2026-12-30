# Capstone System Architecture

## 1. End-to-End Microservices Architecture
```mermaid
flowchart LR
    UI["React Vite Frontend (5173)\n/ Angular Material App"] --> GW["API Gateway (8080)\nSpring Cloud Gateway"]
    GW -->|/api/auth/**, /api/students/**| SS["Student Service (8081)\nJWT + RBAC + Resilience4J"]
    GW -->|/api/courses/**| CS["Course Service (8082)"]
    GW -->|/api/marks/**| MS["Marks Service (8083)"]

    SS -.->|Register / Discover| EUR["Eureka Server (8761)"]
    CS -.->|Register / Discover| EUR
    MS -.->|Register / Discover| EUR
    GW -.->|Discover lb://| EUR

    SS -->|OpenFeign + CircuitBreaker| CS
    SS -->|Publish student-events| K["Apache Kafka (9092)"]
    K -->|Consume student-events| MS

    SS --> DB1[("studentdb")]
    CS --> DB2[("coursedb")]
    MS --> DB3[("marksdb")]
```

## 2. Resilience4J Circuit Breaker State Transitions
```mermaid
stateDiagram-v2
    [*] --> CLOSED
    CLOSED --> OPEN: Failure rate >= 50% (window 5, min 3 calls)
    OPEN --> HALF_OPEN: After waitDurationInOpenState (10s)
    HALF_OPEN --> CLOSED: Permitted probe calls succeed (2)
    HALF_OPEN --> OPEN: Probe calls fail
```

## 3. JWT + RBAC Flow
```mermaid
sequenceDiagram
    participant U as Frontend User
    participant G as API Gateway
    participant S as Student Service
    U->>G: POST /api/auth/login {email, password}
    G->>S: Forward request
    S-->>U: 200 OK {token (JWT), role: ADMIN/FACULTY/STUDENT}
    U->>G: GET /api/students (Authorization: Bearer <JWT>)
    G->>S: Forward with JWT
    S-->>U: 200 OK (authorized by role)
```
