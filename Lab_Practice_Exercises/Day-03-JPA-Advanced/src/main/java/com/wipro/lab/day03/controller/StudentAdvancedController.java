package com.wipro.lab.day03.controller;

import com.wipro.lab.day03.model.Student;
import com.wipro.lab.day03.repository.StudentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/students")
public class StudentAdvancedController {
    private final StudentRepository repo;

    public StudentAdvancedController(StudentRepository repo) { this.repo = repo; }

    @GetMapping
    public Page<Student> listPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "studentName") String sortBy,
            @RequestParam(defaultValue = "asc") String dir,
            @RequestParam(required = false) String department) {
        Sort sort = dir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        PageRequest pageable = PageRequest.of(page, size, sort);
        if (department != null && !department.isBlank()) {
            return repo.findByDepartment_NameIgnoreCase(department, pageable);
        }
        return repo.findAll(pageable);
    }

    @GetMapping("/top")
    public List<Student> topScorers(@RequestParam(defaultValue = "80") double minMarks) {
        return repo.findTopScorers(minMarks);
    }

    @GetMapping("/average")
    public Map<String, Object> avgByDept(@RequestParam String department) {
        return Map.of("department", department, "averageMarks", repo.findAverageMarksByDepartment(department));
    }

    @GetMapping("/by-course/{code}")
    public List<Student> byCourse(@PathVariable String code) {
        return repo.findByCourseCode(code);
    }
}
