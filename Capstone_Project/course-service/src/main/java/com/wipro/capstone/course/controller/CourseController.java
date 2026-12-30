package com.wipro.capstone.course.controller;

import com.wipro.capstone.course.model.Course;
import com.wipro.capstone.course.repository.CourseRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
@CrossOrigin(origins = "*")
@Tag(name = "Courses", description = "Course Management Service APIs")
public class CourseController {
    private final CourseRepository repo;
    public CourseController(CourseRepository repo) { this.repo = repo; }

    @GetMapping @Operation(summary = "List all courses or filter by department")
    public List<Course> list(@RequestParam(required = false) String department) {
        if (department != null && !department.isBlank()) return repo.findByDepartmentIgnoreCase(department);
        return repo.findAll();
    }

    @GetMapping("/{id}") @Operation(summary = "Get course by ID")
    public Course get(@PathVariable Long id) {
        return repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found: " + id));
    }

    @PostMapping @Operation(summary = "Create a new course")
    public ResponseEntity<Course> create(@Valid @RequestBody Course c) {
        if (repo.existsByCodeIgnoreCase(c.getCode()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Course code already exists: " + c.getCode());
        return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(c));
    }

    @PutMapping("/{id}") @Operation(summary = "Update a course")
    public Course update(@PathVariable Long id, @Valid @RequestBody Course in) {
        Course c = get(id);
        c.setCode(in.getCode()); c.setTitle(in.getTitle());
        c.setDepartment(in.getDepartment()); c.setCredits(in.getCredits());
        c.setInstructor(in.getInstructor());
        return repo.save(c);
    }

    @DeleteMapping("/{id}") @Operation(summary = "Delete a course")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found: " + id);
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
