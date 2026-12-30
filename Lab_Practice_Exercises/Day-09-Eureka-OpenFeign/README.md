# Day 09 — Netflix OSS and Spring Cloud (Eureka & OpenFeign)

Full runnable implementations live in `../Capstone-Project/`:
- **Eureka Discovery Server**: `../Capstone-Project/eureka-server` (`http://localhost:8761`)
- **Registered Clients**: `student-service`, `course-service`, `marks-service`
- **Service-to-Service Communication**: OpenFeign + Spring Cloud LoadBalancer (`CourseClient`, `MarksClient`)

Snapshots in `src/`: `EurekaServerApplication.java`, `CourseClient.java`, `MarksClient.java`.
