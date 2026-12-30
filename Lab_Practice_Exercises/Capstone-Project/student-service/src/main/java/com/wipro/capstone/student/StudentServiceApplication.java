package com.wipro.capstone.student;

import com.wipro.capstone.student.model.*;
import com.wipro.capstone.student.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@SpringBootApplication
@EnableFeignClients
public class StudentServiceApplication {
    public static void main(String[] args) { SpringApplication.run(StudentServiceApplication.class, args); }

    @Bean
    CommandLineRunner seed(StudentRepository students, UserAccountRepository users, PasswordEncoder encoder) {
        return args -> {
            if (!users.existsByEmailIgnoreCase("admin@campus.edu")) {
                users.save(new UserAccount("Campus Admin", "admin@campus.edu", encoder.encode("admin123"), Role.ADMIN));
            }
            if (!users.existsByEmailIgnoreCase("faculty@campus.edu")) {
                users.save(new UserAccount("Dr. Rao", "faculty@campus.edu", encoder.encode("faculty123"), Role.FACULTY));
            }
            if (!users.existsByEmailIgnoreCase("student@campus.edu")) {
                users.save(new UserAccount("Ananya Reddy", "student@campus.edu", encoder.encode("student123"), Role.STUDENT));
            }
            if (students.count() == 0) {
                students.saveAll(List.of(
                    new Student("Ananya Reddy", "CSE", "ananya@campus.edu", 91.5),
                    new Student("Rohan Sharma", "ECE", "rohan@campus.edu", 78.0),
                    new Student("Meera Iyer", "CSE", "meera@campus.edu", 86.5),
                    new Student("Karthik Naidu", "IT", "karthik@campus.edu", 82.0)
                ));
            }
        };
    }
}
