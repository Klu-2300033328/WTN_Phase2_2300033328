# Day 11 — Circuit Breaker using Resilience4J

Integrated in `../Capstone-Project/student-service`:
- **Configuration** (`application.properties`):
  - `slidingWindowSize=5`
  - `minimumNumberOfCalls=3`
  - `failureRateThreshold=50`
  - `waitDurationInOpenState=10s`
  - `permittedNumberOfCallsInHalfOpenState=2`
- **Endpoint**: `GET http://localhost:8081/api/students/courses-preview`
- **Fallback**: `fallbackCourses(Throwable ex)` returns a safe degraded response when `course-service` is down.
- **Observe States**: `GET http://localhost:8081/actuator/circuitbreakers` (`CLOSED` → `OPEN` → `HALF_OPEN`).
