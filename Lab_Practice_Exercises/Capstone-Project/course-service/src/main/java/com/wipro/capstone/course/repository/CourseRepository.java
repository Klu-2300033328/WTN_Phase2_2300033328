package com.wipro.capstone.course.repository;
import com.wipro.capstone.course.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByDepartmentIgnoreCase(String department);
    boolean existsByCodeIgnoreCase(String code);
}
