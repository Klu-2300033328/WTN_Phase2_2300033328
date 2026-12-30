package com.wipro.lab.day06.controller;

import com.wipro.lab.day06.model.Student;
import com.wipro.lab.day06.repository.StudentRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/students")
@Tag(name = "Students", description = "CRUD endpoints for managing student records")
public class StudentController {
    private final StudentRepository repo;
    public StudentController(StudentRepository repo) { this.repo = repo; }

    @Operation(summary = "List all students", description = "Returns all student records stored in the database.")
    @ApiResponse(responseCode = "200", description = "Students retrieved successfully")
    @GetMapping
    public List<Student> getAll() { return repo.findAll(); }

    @Operation(summary = "Get student by ID", description = "Fetches a single student matching the provided ID.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Student found",
            content = @Content(schema = @Schema(implementation = Student.class))),
        @ApiResponse(responseCode = "404", description = "Student not found", content = @Content)
    })
    @GetMapping("/{id}")
    public ResponseEntity<Student> getById(
            @Parameter(description = "ID of the student to retrieve", example = "1") @PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Create a student", description = "Registers a new student record.")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Student created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid student payload", content = @Content)
    })
    @PostMapping
    public ResponseEntity<Student> create(@Valid @RequestBody Student student) {
        return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(student));
    }

    @Operation(summary = "Update a student", description = "Updates details of an existing student by ID.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Student updated"),
        @ApiResponse(responseCode = "404", description = "Student not found", content = @Content)
    })
    @PutMapping("/{id}")
    public ResponseEntity<Student> update(
            @Parameter(description = "ID of the student to update", example = "1") @PathVariable Long id,
            @Valid @RequestBody Student in) {
        return repo.findById(id).map(s -> {
            s.setStudentName(in.getStudentName());
            s.setDepartment(in.getDepartment());
            s.setEmail(in.getEmail());
            s.setMarks(in.getMarks());
            return ResponseEntity.ok(repo.save(s));
        }).orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Delete a student", description = "Deletes a student record by ID.")
    @ApiResponses({
        @ApiResponse(responseCode = "204", description = "Student deleted"),
        @ApiResponse(responseCode = "404", description = "Student not found", content = @Content)
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @Parameter(description = "ID of the student to delete", example = "1") @PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
