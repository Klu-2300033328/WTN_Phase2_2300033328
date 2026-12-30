# Day 02 — Spring Data JPA and Database Connectivity

## Exercises Covered
- **Exercise 1**: Connected Spring Boot with MySQL `studentdb` (`application-mysql.properties`) + default H2 profile (`application.properties`), `Student` entity, `StudentRepository extends JpaRepository<Student, Long>`, implementing `save()`, `findAll()`, `findById()`, `deleteById()`.
- **Exercise 2**: Custom derived query methods:
  - `findByDepartment(String department)`
  - `findByStudentName(String studentName)`
  - `findByMarksGreaterThan(double marks)`
- **Exercise 3**: SQL verification script provided in `verify-mysql.sql`.

## Run
```bash
# Default H2 in-memory mode
mvn spring-boot:run

# MySQL studentdb mode
mvn spring-boot:run -Dspring-boot.run.profiles=mysql
```
