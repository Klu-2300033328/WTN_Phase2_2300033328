package com.wipro.lab.day02.controller;

import com.wipro.lab.day02.model.Student;
import com.wipro.lab.day02.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/students")
public class StudentController {

    private final StudentRepository repo;

    public StudentController(StudentRepository repo) {
        this.repo = repo;
    }

    @PostMapping
    public ResponseEntity<Student> save(@RequestBody Student student) {
        return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(student));
    }

    @GetMapping
    public List<Student> findAll() {
        return repo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Student> findById(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteById(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/department/{department}")
    public List<Student> findByDepartment(@PathVariable String department) {
        return repo.findByDepartment(department);
    }

    @GetMapping("/name/{studentName}")
    public List<Student> findByStudentName(@PathVariable String studentName) {
        return repo.findByStudentName(studentName);
    }

    @GetMapping("/marks-gt/{marks}")
    public List<Student> findByMarksGreaterThan(@PathVariable double marks) {
        return repo.findByMarksGreaterThan(marks);
    }
}
