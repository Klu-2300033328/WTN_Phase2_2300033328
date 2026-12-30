# Day 03 — Spring Data JPA Advanced Operations

## Exercises Covered
- **Exercise 1**: Pagination & Sorting (`GET /students?page=0&size=2&sortBy=marks&dir=desc&department=CSE`)
- **Exercise 2**: Entity Relationships:
  - `Student` ↔ `Address` (**One-to-One**)
  - `Department` ↔ `Student` (**One-to-Many**)
  - `Student` ↔ `Course` (**Many-to-Many**)
- **Exercise 3**: Custom JPQL queries in `StudentRepository`:
  - `GET /students/top?minMarks=80`
  - `GET /students/average?department=CSE`
  - `GET /students/by-course/CS101`
