package com.wipro.lab.day04.controller;

import com.wipro.lab.day04.exception.*;
import com.wipro.lab.day04.model.Student;
import com.wipro.lab.day04.repository.StudentRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/students")
public class StudentController {
    private final StudentRepository repo;

    public StudentController(StudentRepository repo) { this.repo = repo; }

    @GetMapping
    public List<Student> all() { return repo.findAll(); }

    @GetMapping("/{id}")
    public Student byId(@PathVariable Long id) {
        return repo.findById(id).orElseThrow(() -> new StudentNotFoundException("Student not found with id: " + id));
    }

    @PostMapping
    public ResponseEntity<Student> create(@Valid @RequestBody Student student) {
        if (repo.existsByEmailIgnoreCase(student.getEmail())) {
            throw new DuplicateStudentException("Student already exists with email: " + student.getEmail());
        }
        if (student.getMarks() < 0 || student.getMarks() > 100) {
            throw new InvalidMarksException("Marks must be between 0 and 100");
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(student));
    }

    @PutMapping("/{id}/marks")
    public Student updateMarks(@PathVariable Long id, @RequestParam double marks) {
        if (marks < 0 || marks > 100) {
            throw new InvalidMarksException("Invalid marks: " + marks + ". Allowed range is 0 to 100.");
        }
        Student s = repo.findById(id).orElseThrow(() -> new StudentNotFoundException("Student not found with id: " + id));
        s.setMarks(marks);
        return repo.save(s);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) {
            throw new StudentNotFoundException("Student not found with id: " + id);
        }
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
