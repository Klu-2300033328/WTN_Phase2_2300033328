package com.wipro.capstone.student.controller;

import com.wipro.capstone.student.kafka.StudentEventProducer;
import com.wipro.capstone.student.model.Student;
import com.wipro.capstone.student.repository.StudentRepository;
import com.wipro.capstone.student.service.CourseIntegrationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "*")
@Tag(name = "Students", description = "Student Registration Service APIs (JWT + RBAC)")
public class StudentController {
    private final StudentRepository repo;
    private final StudentEventProducer producer;
    private final CourseIntegrationService courseIntegration;

    public StudentController(StudentRepository repo, StudentEventProducer producer,
                             CourseIntegrationService courseIntegration) {
        this.repo = repo;
        this.producer = producer;
        this.courseIntegration = courseIntegration;
    }

    @GetMapping @Operation(summary = "List all students (ADMIN, FACULTY, STUDENT)")
    public List<Student> list(@RequestParam(required = false) String department) {
        if (department != null && !department.isBlank()) return repo.findByDepartmentIgnoreCase(department);
        return repo.findAll();
    }

    @GetMapping("/{id}") @Operation(summary = "Get student by ID")
    public Student get(@PathVariable Long id) {
        return repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found: " + id));
    }

    @PostMapping @Operation(summary = "Register a new student and emit Kafka event (ADMIN, FACULTY)")
    public ResponseEntity<Student> create(@Valid @RequestBody Student s) {
        if (repo.existsByEmailIgnoreCase(s.getEmail()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
        Student saved = repo.save(s);
        producer.publishStudentRegistered(saved);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}") @Operation(summary = "Update student (ADMIN, FACULTY)")
    public Student update(@PathVariable Long id, @Valid @RequestBody Student in) {
        Student s = get(id);
        s.setStudentName(in.getStudentName());
        s.setDepartment(in.getDepartment());
        s.setEmail(in.getEmail());
        s.setMarks(in.getMarks());
        return repo.save(s);
    }

    @DeleteMapping("/{id}") @Operation(summary = "Delete student (ADMIN only)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found: " + id);
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/courses-preview") @Operation(summary = "Fetch courses via OpenFeign + Resilience4J Circuit Breaker")
    public List<Map<String, Object>> coursesPreview() {
        return courseIntegration.fetchCourses();
    }
}
