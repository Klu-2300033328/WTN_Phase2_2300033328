package com.wipro.lab.day03.repository;

import com.wipro.lab.day03.model.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {
    Page<Student> findByDepartment_NameIgnoreCase(String departmentName, Pageable pageable);

    // Custom JPQL Queries
    @Query("SELECT s FROM Student s WHERE s.marks >= :minMarks ORDER BY s.marks DESC")
    List<Student> findTopScorers(@Param("minMarks") double minMarks);

    @Query("SELECT AVG(s.marks) FROM Student s WHERE LOWER(s.department.name) = LOWER(:dept)")
    Double findAverageMarksByDepartment(@Param("dept") String dept);

    @Query("SELECT DISTINCT s FROM Student s JOIN s.courses c WHERE UPPER(c.code) = UPPER(:code)")
    List<Student> findByCourseCode(@Param("code") String code);
}
