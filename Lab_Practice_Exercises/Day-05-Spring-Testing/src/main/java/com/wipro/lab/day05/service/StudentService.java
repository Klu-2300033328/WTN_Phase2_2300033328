package com.wipro.lab.day05.service;

import com.wipro.lab.day05.exception.StudentNotFoundException;
import com.wipro.lab.day05.model.Student;
import com.wipro.lab.day05.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentService {
    private final StudentRepository repo;

    public StudentService(StudentRepository repo) { this.repo = repo; }

    public Student createStudent(Student student) {
        if (repo.existsByEmailIgnoreCase(student.getEmail())) {
            throw new IllegalArgumentException("Duplicate email: " + student.getEmail());
        }
        return repo.save(student);
    }

    public List<Student> getAllStudents() { return repo.findAll(); }

    public Student getStudentById(Long id) {
        return repo.findById(id).orElseThrow(() -> new StudentNotFoundException("Student not found: " + id));
    }

    public Student updateStudent(Long id, Student in) {
        Student existing = getStudentById(id);
        existing.setStudentName(in.getStudentName());
        existing.setDepartment(in.getDepartment());
        existing.setEmail(in.getEmail());
        existing.setMarks(in.getMarks());
        return repo.save(existing);
    }

    public void deleteStudent(Long id) {
        if (!repo.existsById(id)) {
            throw new StudentNotFoundException("Student not found: " + id);
        }
        repo.deleteById(id);
    }
}
