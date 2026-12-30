package com.wipro.lab.day05.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "students")
public class Student {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long studentId;
    @NotBlank(message = "Student name cannot be empty")
    private String studentName;
    @NotBlank(message = "Department is required")
    private String department;
    @NotBlank(message = "Email is required") @Email(message = "Email must be valid")
    @Column(unique = true)
    private String email;
    @DecimalMin("0.0") @DecimalMax("100.0")
    private double marks;

    public Student() {}
    public Student(Long studentId, String studentName, String department, String email, double marks) {
        this.studentId = studentId; this.studentName = studentName;
        this.department = department; this.email = email; this.marks = marks;
    }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public double getMarks() { return marks; }
    public void setMarks(double marks) { this.marks = marks; }
}
