package com.booknest.reservation.kafka;

import java.util.Map;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

@Component
public class ReservationEventPublisher {
    private static final Logger log = LoggerFactory.getLogger(ReservationEventPublisher.class);
    private final Optional<KafkaTemplate<String, String>> kafka;
    private final ObjectMapper mapper;

    public ReservationEventPublisher(Optional<KafkaTemplate<String, String>> kafka, ObjectMapper mapper) {
        this.kafka = kafka;
        this.mapper = mapper;
    }

    public void publish(String topic, Map<String, Object> payload) {
        if (kafka.isEmpty()) {
            log.debug("Kafka disabled; skipping event on {}", topic);
            return;
        }
        try {
            kafka.get().send(topic, mapper.writeValueAsString(payload));
        } catch (Exception e) {
            log.warn("Could not publish Kafka event to {}: {}", topic, e.getMessage());
        }
    }
}
