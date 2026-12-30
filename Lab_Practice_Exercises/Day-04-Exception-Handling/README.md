# Day 04 — Exception Handling and REST API Validation

## Exercises Covered
- **Exercise 1**: Custom exceptions:
  - `StudentNotFoundException` (`404 Not Found`)
  - `DuplicateStudentException` (`409 Conflict`)
  - `InvalidMarksException` (`400 Bad Request`)
- **Exercise 2**: Global exception handling with `@ControllerAdvice` and `@ExceptionHandler` (`GlobalExceptionHandler`)
- **Exercise 3**: `@Valid` Bean Validation on `Student`:
  - `studentName`: `@NotBlank`
  - `email`: `@NotBlank` + `@Email`
  - `marks`: `@DecimalMin("0.0")` + `@DecimalMax("100.0")`
