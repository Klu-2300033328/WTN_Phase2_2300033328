package com.wipro.lab.day03.repository;
import com.wipro.lab.day03.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;
public interface CourseRepository extends JpaRepository<Course, Long> {}
