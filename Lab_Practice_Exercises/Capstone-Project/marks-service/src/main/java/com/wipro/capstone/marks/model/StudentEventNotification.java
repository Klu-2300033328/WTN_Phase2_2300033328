package com.wipro.capstone.marks.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "notifications")
public class StudentEventNotification {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String topic;
    private String message;
    private Instant receivedAt = Instant.now();

    public StudentEventNotification() {}
    public StudentEventNotification(String topic, String message) {
        this.topic = topic; this.message = message; this.receivedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getTopic() { return topic; }
    public String getMessage() { return message; }
    public Instant getReceivedAt() { return receivedAt; }
}
