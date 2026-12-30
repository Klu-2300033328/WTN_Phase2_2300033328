package com.wipro.lab.day05.controller;

import com.wipro.lab.day05.exception.StudentNotFoundException;
import com.wipro.lab.day05.model.Student;
import com.wipro.lab.day05.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/students")
public class StudentController {
    private final StudentService service;
    public StudentController(StudentService service) { this.service = service; }

    @GetMapping public List<Student> getAll() { return service.getAllStudents(); }
    @GetMapping("/{id}") public Student getById(@PathVariable Long id) { return service.getStudentById(id); }
    @PostMapping public ResponseEntity<Student> create(@Valid @RequestBody Student s) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createStudent(s));
    }
    @PutMapping("/{id}") public Student update(@PathVariable Long id, @Valid @RequestBody Student s) {
        return service.updateStudent(id, s);
    }
    @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(StudentNotFoundException.class)
    public ResponseEntity<Map<String, String>> notFound(StudentNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", ex.getMessage()));
    }
}
