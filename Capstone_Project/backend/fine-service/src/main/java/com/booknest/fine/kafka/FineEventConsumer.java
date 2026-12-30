package com.booknest.fine.kafka;

import com.booknest.fine.service.FineService;
import com.booknest.fine.service.FineService.CalculateRequest;
import java.time.LocalDate;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

@Component
@ConditionalOnProperty(name = "app.kafka.enabled", havingValue = "true")
public class FineEventConsumer {
    private static final Logger log = LoggerFactory.getLogger(FineEventConsumer.class);
    private final FineService fineService;
    private final ObjectMapper mapper;

    public FineEventConsumer(FineService fineService, ObjectMapper mapper) {
        this.fineService = fineService;
        this.mapper = mapper;
    }

    @KafkaListener(topics = {"booknest.book.returned", "booknest.book.overdue"}, groupId = "fine-service-group")
    @SuppressWarnings("unchecked")
    public void onLoanEvent(String payload) {
        try {
            Map<String, Object> evt = mapper.readValue(payload, Map.class);
            if (evt.get("dueDate") == null) return;
            fineService.calculateAndSave(new CalculateRequest(
                ((Number) evt.get("loanId")).longValue(),
                ((Number) evt.get("userId")).longValue(),
                ((Number) evt.get("bookId")).longValue(),
                LocalDate.parse(String.valueOf(evt.get("dueDate"))),
                evt.get("returnedDate") == null ? null : LocalDate.parse(String.valueOf(evt.get("returnedDate"))),
                evt.get("finePerDay") == null ? null : ((Number) evt.get("finePerDay")).intValue()
            ));
            log.info("FineService processed loan event: {}", payload);
        } catch (Exception e) {
            log.warn("FineService could not process event {}: {}", payload, e.getMessage());
        }
    }
}
