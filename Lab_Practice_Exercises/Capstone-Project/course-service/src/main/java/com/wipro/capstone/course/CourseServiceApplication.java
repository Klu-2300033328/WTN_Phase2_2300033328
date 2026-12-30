package com.wipro.capstone.course;

import com.wipro.capstone.course.model.Course;
import com.wipro.capstone.course.repository.CourseRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.util.List;

@SpringBootApplication
public class CourseServiceApplication {
    public static void main(String[] args) { SpringApplication.run(CourseServiceApplication.class, args); }

    @Bean
    CommandLineRunner seed(CourseRepository repo) {
        return args -> {
            if (repo.count() == 0) {
                repo.saveAll(List.of(
                    new Course("CS101", "Spring Boot & Microservices", "CSE", 4, "Dr. Rao"),
                    new Course("CS202", "React & TypeScript Frontend", "CSE", 3, "Prof. Nair"),
                    new Course("CS303", "Cloud & Apache Kafka", "CSE", 4, "Dr. Sharma"),
                    new Course("EC201", "Digital Signal Processing", "ECE", 4, "Prof. Iyer"),
                    new Course("IT105", "Database Systems & SQL", "IT", 3, "Dr. Menon")
                ));
            }
        };
    }
}
