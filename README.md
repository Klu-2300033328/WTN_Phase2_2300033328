# WTN Phase 2 – Practice Work and Capstone Projects

This repository contains the work I completed as part of Wipro TalentNext Phase 2. I have kept the daily exercises, backend and frontend practice, and capstone projects in separate folders so it is easier to follow the work topic by topic.

There are two main sections:

- **Capstone_Project** – BookNest, a library management application that was developed first as a Spring Boot application and then organised into microservices.
- **Lab_Practice_Exercises** – daily practice work covering Spring Boot, microservices, React, TypeScript, Angular, and a Student Management capstone.

## Repository layout

```text
WTN_Phase2_2300033328/
│
├── Capstone_Project/
│   ├── backend/                 # BookNest Spring Boot application and microservices
│   ├── frontend/                # React frontend
│   ├── database/                # SQL migration scripts
│   ├── documentation/           # Architecture, API and setup notes
│   └── docker-compose.kafka.yml
│
└── Lab_Practice_Exercises/
    ├── Day-01-Spring-REST/
    ├── Day-02-Spring-Data-JPA/
    ├── Day-03-JPA-Advanced/
    ├── Day-04-Exception-Handling/
    ├── Day-05-Spring-Testing/
    ├── Day-06-OpenAPI-Swagger/
    ├── Day-07-Monolith-Intro/
    ├── Day-08-Microservices-Split/
    ├── Day-09-Eureka-OpenFeign/
    ├── Day-10-Spring-Cloud-Gateway/
    ├── Day-11-Resilience4J-CircuitBreaker/
    ├── Day-12-Apache-Kafka/
    ├── Day-13-GenAI-Backend-Evaluation/
    ├── Day-14 to Day-22/        # React, routing and backend integration
    ├── Day-24 to Day-33/        # TypeScript and Angular
    ├── Capstone-Project/        # Student Management microservices application
    └── student-management/      # Monolithic student management application
```

## 1. BookNest – Library Management System

**Location:** [`Capstone_Project/`](./Capstone_Project/)

BookNest is a library management application for students and library staff. It includes a React frontend and a Spring Boot backend. The backend also contains a microservices implementation, with separate services for authentication, users, books, issuing books, fines, and reservations.

Some of the main features are:

- User registration and login with role-based access for students, librarians, and administrators.
- Book and category management.
- Book search, availability checking, wishlist, and cart.
- Book issue, return, due-date management, and reservations.
- Fine calculation and fine payment management.
- Library reports and dashboard information.

**Backend services and supporting components:**

| Component | Responsibility |
| --- | --- |
| Eureka Server | Service registration and discovery |
| API Gateway | Entry point for frontend API requests and service routing |
| Auth Service | Login, registration, and JWT generation |
| User Service | User profiles and account management |
| Book Service | Books, categories, wishlist, and cart |
| Issue Service | Book loans, issue/return operations, and reports |
| Fine Service | Fine calculation and payment status |
| Reservation Service | Book reservation queue |

**Main technologies used**

- Java and Spring Boot
- Spring Data JPA and Spring Security
- Spring Cloud Gateway and Netflix Eureka
- JWT authentication
- MySQL
- React, React Router, and Vite
- Apache Kafka for event-based communication (optional, controlled through configuration)
- Resilience4j for circuit breakers
- OpenAPI / Swagger

The `documentation` folder contains the architecture overview, API documentation, project analysis, and Windows setup instructions. Start with [`RUN_WINDOWS.md`](./Capstone_Project/documentation/RUN_WINDOWS.md) if you want to run the microservices version.

## 2. Lab Practice Exercises

**Location:** [`Lab_Practice_Exercises/`](./Lab_Practice_Exercises/)

This folder contains the hands-on exercises arranged by day. The work moves from basic REST API development to database operations, testing, microservices, frontend development, and Angular.

| Exercise | Topics covered |
| --- | --- |
| Day 01–03 | Spring REST APIs, Spring Data JPA, MySQL, pagination, sorting, entity relationships, and JPQL |
| Day 04–06 | Exception handling, validation, JUnit, Mockito, MockMvc, and Swagger |
| Day 07–12 | Monolithic architecture, microservices, Eureka, OpenFeign, API Gateway, Resilience4j, and Kafka |
| Day 13 | GenAI-assisted backend evaluation, API test cases, debugging, SQL queries, and code review |
| Day 14–22 | React setup, components, props, state, events, forms, hooks, context, routing, Node.js demos, and backend integration |
| Day 24–33 | TypeScript fundamentals and Angular components, data binding, directives, lifecycle, services, routing, HTTP, forms, and Angular Material |

Most day folders include their own `README.md`, source code, and screenshots or Postman collections where applicable. Open the README inside a day folder for its exercises and run instructions.

### Student Management Capstone

**Location:** [`Lab_Practice_Exercises/Capstone-Project/`](./Lab_Practice_Exercises/Capstone-Project/)

The Student Management application brings several of the topics from the daily exercises together. It has a React frontend and Spring Boot microservices for students, courses, and marks, with an API Gateway and Eureka service discovery.

It includes JWT-based authentication and role-based access, service-to-service communication, Kafka event handling, database scripts, API testing material, and project documentation.

## Tools and technologies

The repository includes work with the following tools and technologies:

- **Languages:** Java, JavaScript, TypeScript, SQL
- **Backend:** Spring Boot, Spring MVC, Spring Data JPA, Spring Security, Maven
- **Frontend:** React, React Router, Vite, Angular
- **Databases:** MySQL, H2
- **Microservices:** Spring Cloud Gateway, Eureka, OpenFeign
- **Messaging and resilience:** Apache Kafka, Resilience4j
- **Testing and API tools:** JUnit 5, Mockito, MockMvc, Postman, Swagger / OpenAPI
- **Development tools:** Git, GitHub, Node.js, npm, Docker Compose

## Running the projects

Each project has its own dependencies and configuration, so there is no single command that starts everything in this repository.

Before running a project, check its folder-level README and configuration files. In general, you may need:

- JDK 21 or a compatible version
- Apache Maven
- Node.js and npm for the frontend projects
- MySQL or H2, depending on the project configuration
- Docker Desktop if you want to run the optional Kafka setup

For BookNest, follow [`Capstone_Project/documentation/RUN_WINDOWS.md`](./Capstone_Project/documentation/RUN_WINDOWS.md).

For the Student Management capstone, see [`Lab_Practice_Exercises/Capstone-Project/README.md`](./Lab_Practice_Exercises/Capstone-Project/README.md).

## Note

This repository is a record of my Phase 2 learning and implementation work. Some folders contain standalone exercises, while others are larger applications that combine multiple concepts. Please refer to the README and configuration inside each project for its exact setup and requirements.
