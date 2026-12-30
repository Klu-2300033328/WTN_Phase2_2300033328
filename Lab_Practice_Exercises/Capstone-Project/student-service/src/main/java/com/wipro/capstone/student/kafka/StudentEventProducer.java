package com.wipro.capstone.student.kafka;

import com.wipro.capstone.student.model.Student;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

/** Kafka Producer publishing student registration events to topic "student-events". */
@Service
public class StudentEventProducer {
    private static final Logger log = LoggerFactory.getLogger(StudentEventProducer.class);
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final boolean enabled;
    private final String topic;

    public StudentEventProducer(KafkaTemplate<String, String> kafkaTemplate,
                                @Value("${app.kafka.enabled:false}") boolean enabled,
                                @Value("${app.kafka.topic:student-events}") String topic) {
        this.kafkaTemplate = kafkaTemplate;
        this.enabled = enabled;
        this.topic = topic;
    }

    public void publishStudentRegistered(Student student) {
        String payload = String.format("StudentRegistered: %s (%s) <%s>",
                student.getStudentName(), student.getDepartment(), student.getEmail());
        if (!enabled) {
            log.info("[Kafka Disabled - Simulated] topic={} payload={}", topic, payload);
            return;
        }
        kafkaTemplate.send(topic, String.valueOf(student.getStudentId()), payload);
        log.info("[Kafka Producer] Published to {}: {}", topic, payload);
    }
}
