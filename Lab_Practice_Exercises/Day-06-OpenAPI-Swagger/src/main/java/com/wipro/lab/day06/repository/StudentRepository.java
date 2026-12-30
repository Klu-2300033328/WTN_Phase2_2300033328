package com.wipro.lab.day06.repository;
import com.wipro.lab.day06.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
public interface StudentRepository extends JpaRepository<Student, Long> {}
