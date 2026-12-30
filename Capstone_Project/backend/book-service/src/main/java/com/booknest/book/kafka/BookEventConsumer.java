package com.booknest.book.kafka;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "app.kafka.enabled", havingValue = "true")
public class BookEventConsumer {
    private static final Logger log = LoggerFactory.getLogger(BookEventConsumer.class);

    @KafkaListener(topics = "booknest.book.issued", groupId = "book-service-group")
    public void onBookIssued(String payload) {
        log.info("BookService received book-issued event: {}", payload);
    }

    @KafkaListener(topics = "booknest.book.returned", groupId = "book-service-group")
    public void onBookReturned(String payload) {
        log.info("BookService received book-returned event: {}", payload);
    }
}
