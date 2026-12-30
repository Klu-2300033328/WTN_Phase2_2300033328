package com.wipro.capstone.marks.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "marks")
public class MarkRecord {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotNull private Long studentId;
    @NotBlank private String studentName;
    @NotBlank private String courseCode;
    @DecimalMin("0.0") @DecimalMax("100.0") private double score;
    private String grade;
    private String semester;

    public MarkRecord() {}
    public MarkRecord(Long studentId, String studentName, String courseCode, double score, String semester) {
        this.studentId = studentId; this.studentName = studentName; this.courseCode = courseCode;
        this.score = score; this.semester = semester; this.grade = computeGrade(score);
    }

    public static String computeGrade(double s) {
        if (s >= 90) return "A+";
        if (s >= 80) return "A";
        if (s >= 70) return "B";
        if (s >= 60) return "C";
        if (s >= 40) return "D";
        return "F";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public String getCourseCode() { return courseCode; }
    public void setCourseCode(String courseCode) { this.courseCode = courseCode; }
    public double getScore() { return score; }
    public void setScore(double score) { this.score = score; this.grade = computeGrade(score); }
    public String getGrade() { return grade; }
    public void setGrade(String grade) { this.grade = grade; }
    public String getSemester() { return semester; }
    public void setSemester(String semester) { this.semester = semester; }
}
