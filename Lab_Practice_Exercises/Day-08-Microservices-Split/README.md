# Day 08 — Convert Monolith into Microservices

Independent Spring Boot applications live in `../Capstone-Project/`:
1. **Student Service** — Port `8081` (`studentdb`)
2. **Course Service** — Port `8082` (`coursedb`)
3. **Marks Service** — Port `8083` (`marksdb`)

Key source snapshots are copied into `src/`:
- `StudentController.java`
- `CourseController.java`
- `MarksController.java`

See `../Capstone-Project/documentation/StudentManagement.postman_collection.json` to test each service independently.
