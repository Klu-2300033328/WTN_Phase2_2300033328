package com.wipro.capstone.marks.controller;

import com.wipro.capstone.marks.model.MarkRecord;
import com.wipro.capstone.marks.model.StudentEventNotification;
import com.wipro.capstone.marks.repository.MarkRepository;
import com.wipro.capstone.marks.repository.NotificationRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/marks")
@CrossOrigin(origins = "*")
@Tag(name = "Marks", description = "Marks Management & Kafka Notification APIs")
public class MarksController {
    private final MarkRepository marks;
    private final NotificationRepository notifications;

    public MarksController(MarkRepository marks, NotificationRepository notifications) {
        this.marks = marks;
        this.notifications = notifications;
    }

    @GetMapping @Operation(summary = "List all mark records")
    public List<MarkRecord> list() { return marks.findAll(); }

    @GetMapping("/student/{studentId}") @Operation(summary = "Get marks for a student")
    public List<MarkRecord> byStudent(@PathVariable Long studentId) { return marks.findByStudentId(studentId); }

    @PostMapping @Operation(summary = "Record marks for a student")
    public ResponseEntity<MarkRecord> create(@Valid @RequestBody MarkRecord record) {
        record.setGrade(MarkRecord.computeGrade(record.getScore()));
        return ResponseEntity.status(HttpStatus.CREATED).body(marks.save(record));
    }

    @PutMapping("/{id}") @Operation(summary = "Update a mark record")
    public MarkRecord update(@PathVariable Long id, @Valid @RequestBody MarkRecord in) {
        MarkRecord m = marks.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mark record not found: " + id));
        m.setStudentId(in.getStudentId());
        m.setStudentName(in.getStudentName());
        m.setCourseCode(in.getCourseCode());
        m.setScore(in.getScore());
        m.setSemester(in.getSemester());
        return marks.save(m);
    }

    @DeleteMapping("/{id}") @Operation(summary = "Delete a mark record")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!marks.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Mark record not found: " + id);
        marks.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/notifications") @Operation(summary = "View Kafka student-events notifications")
    public List<StudentEventNotification> notifications() { return notifications.findAll(); }
}
