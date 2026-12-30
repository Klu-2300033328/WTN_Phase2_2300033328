package com.wipro.lab.day06.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "students")
@Schema(description = "Student entity representing an enrolled campus student")
public class Student {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Unique student identifier", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Long studentId;

    @NotBlank @Schema(description = "Full name of the student", example = "Ananya Reddy")
    private String studentName;

    @NotBlank @Schema(description = "Academic department", example = "CSE")
    private String department;

    @NotBlank @Email @Column(unique = true)
    @Schema(description = "Unique campus email address", example = "ananya@campus.edu")
    private String email;

    @DecimalMin("0.0") @DecimalMax("100.0")
    @Schema(description = "Marks scored (0 to 100)", example = "91.5")
    private double marks;

    public Student() {}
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
