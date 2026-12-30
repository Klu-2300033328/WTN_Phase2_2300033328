package com.wipro.lab.day03;

import com.wipro.lab.day03.model.*;
import com.wipro.lab.day03.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.util.List;

@SpringBootApplication
public class Day03Application {
    public static void main(String[] args) {
        SpringApplication.run(Day03Application.class, args);
    }

    @Bean
    CommandLineRunner seed(DepartmentRepository depts, CourseRepository courses, StudentRepository students) {
        return args -> {
            if (students.count() > 0) return;
            Department cse = depts.save(new Department("CSE"));
            Department ece = depts.save(new Department("ECE"));
            Course java = courses.save(new Course("CS101", "Spring Boot & JPA", 4));
            Course react = courses.save(new Course("CS202", "React & TypeScript", 3));
            Course dsp = courses.save(new Course("EC301", "Digital Signal Processing", 4));

            Student s1 = new Student("Ananya Reddy", "ananya@campus.edu", 92.5, new Address("Hyderabad", "TS", "500001"), cse);
            s1.getCourses().addAll(List.of(java, react));
            Student s2 = new Student("Rohan Sharma", "rohan@campus.edu", 78.0, new Address("Bengaluru", "KA", "560001"), ece);
            s2.getCourses().addAll(List.of(dsp, java));
            Student s3 = new Student("Meera Iyer", "meera@campus.edu", 88.0, new Address("Chennai", "TN", "600001"), cse);
            s3.getCourses().add(react);
            students.saveAll(List.of(s1, s2, s3));
        };
    }
}
