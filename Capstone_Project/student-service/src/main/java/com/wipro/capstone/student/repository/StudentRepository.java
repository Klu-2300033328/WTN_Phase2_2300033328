package com.wipro.capstone.student.repository;
import com.wipro.capstone.student.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface StudentRepository extends JpaRepository<Student, Long> {
    boolean existsByEmailIgnoreCase(String email);
    List<Student> findByDepartmentIgnoreCase(String department);
}
