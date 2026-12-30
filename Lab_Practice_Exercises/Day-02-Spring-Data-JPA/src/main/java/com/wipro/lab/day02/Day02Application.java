package com.wipro.lab.day02;

import com.wipro.lab.day02.model.Student;
import com.wipro.lab.day02.repository.StudentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.util.List;

@SpringBootApplication
public class Day02Application {
    public static void main(String[] args) {
        SpringApplication.run(Day02Application.class, args);
    }

    @Bean
    CommandLineRunner seed(StudentRepository repo) {
        return args -> {
            if (repo.count() == 0) {
                repo.saveAll(List.of(
                    new Student("Ananya Reddy", "CSE", "ananya@campus.edu", 91.5),
                    new Student("Rohan Sharma", "ECE", "rohan@campus.edu", 78.0),
                    new Student("Meera Iyer", "CSE", "meera@campus.edu", 86.0),
                    new Student("Karthik Naidu", "IT", "karthik@campus.edu", 82.0),
                    new Student("Sneha Patel", "MECH", "sneha@campus.edu", 69.5)
                ));
            }
        };
    }
}
