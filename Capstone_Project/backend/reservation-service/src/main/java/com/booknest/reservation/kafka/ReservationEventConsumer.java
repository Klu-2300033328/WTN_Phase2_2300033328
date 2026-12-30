package com.booknest.reservation.kafka;

import com.booknest.reservation.service.ReservationService;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

@Component
@ConditionalOnProperty(name = "app.kafka.enabled", havingValue = "true")
public class ReservationEventConsumer {
    private static final Logger log = LoggerFactory.getLogger(ReservationEventConsumer.class);
    private final ReservationService reservationService;
    private final ObjectMapper mapper;

    public ReservationEventConsumer(ReservationService reservationService, ObjectMapper mapper) {
        this.reservationService = reservationService;
        this.mapper = mapper;
    }

    @KafkaListener(topics = "booknest.book.returned", groupId = "reservation-service-group")
    @SuppressWarnings("unchecked")
    public void onBookReturned(String payload) {
        try {
            Map<String, Object> evt = mapper.readValue(payload, Map.class);
            Long bookId = ((Number) evt.get("bookId")).longValue();
            reservationService.markNextReady(bookId)
                .ifPresent(r -> log.info("Marked reservation {} READY for book {}", r.id, bookId));
        } catch (Exception e) {
            log.warn("Failed to process book-returned event {}: {}", payload, e.getMessage());
        }
    }
}
