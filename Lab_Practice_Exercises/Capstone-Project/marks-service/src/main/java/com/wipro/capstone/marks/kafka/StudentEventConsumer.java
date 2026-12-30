package com.wipro.capstone.marks.kafka;

import com.wipro.capstone.marks.model.StudentEventNotification;
import com.wipro.capstone.marks.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

/** Kafka Consumer listening on topic "student-events" (Student Registration -> Marks Service). */
@Service
public class StudentEventConsumer {
    private static final Logger log = LoggerFactory.getLogger(StudentEventConsumer.class);
    private final NotificationRepository notifications;

    public StudentEventConsumer(NotificationRepository notifications) {
        this.notifications = notifications;
    }

    @KafkaListener(topics = "student-events", groupId = "marks-service-group")
    public void consumeStudentEvent(String eventPayload) {
        log.info("[Kafka Consumer] Received from student-events: {}", eventPayload);
        notifications.save(new StudentEventNotification("student-events", eventPayload));
    }
}
