package com.wipro.capstone.marks;

import com.wipro.capstone.marks.model.MarkRecord;
import com.wipro.capstone.marks.model.StudentEventNotification;
import com.wipro.capstone.marks.repository.MarkRepository;
import com.wipro.capstone.marks.repository.NotificationRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.util.List;

@SpringBootApplication
public class MarksServiceApplication {
    public static void main(String[] args) { SpringApplication.run(MarksServiceApplication.class, args); }

    @Bean
    CommandLineRunner seed(MarkRepository marks, NotificationRepository notifications) {
        return args -> {
            if (marks.count() == 0) {
                marks.saveAll(List.of(
                    new MarkRecord(1L, "Ananya Reddy", "CS101", 92.5, "Sem 6"),
                    new MarkRecord(1L, "Ananya Reddy", "CS202", 89.0, "Sem 6"),
                    new MarkRecord(2L, "Rohan Sharma", "EC201", 78.0, "Sem 4"),
                    new MarkRecord(3L, "Meera Iyer", "CS303", 86.5, "Sem 8"),
                    new MarkRecord(4L, "Karthik Naidu", "IT105", 82.0, "Sem 2")
                ));
            }
            if (notifications.count() == 0) {
                notifications.save(new StudentEventNotification("student-events", "StudentRegistered: Ananya Reddy (CSE)"));
            }
        };
    }
}
