package com.booknest.reservation.service;

import com.booknest.reservation.entity.Reservation;
import com.booknest.reservation.kafka.ReservationEventPublisher;
import com.booknest.reservation.repository.ReservationRepository;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ReservationService {
    private static final List<String> ACTIVE = List.of("WAITING", "READY");
    private final ReservationRepository reservations;
    private final ReservationEventPublisher events;
    private final ZoneId zone;

    public ReservationService(ReservationRepository reservations,
                              ReservationEventPublisher events,
                              @Value("${app.zone:Asia/Kolkata}") String zone) {
        this.reservations = reservations;
        this.events = events;
        this.zone = ZoneId.of(zone);
    }

    public List<Reservation> listForRole(Long userId, boolean isStaff) {
        List<Reservation> all = reservations.findAll();
        assignQueuePositions(all);
        return isStaff ? all : all.stream().filter(r -> Objects.equals(r.userId, userId)).toList();
    }

    public List<Reservation> queueForBook(Long bookId) {
        List<Reservation> queue = reservations.findByBookIdAndStatusInOrderByReservedDateAscIdAsc(bookId, ACTIVE);
        for (int i = 0; i < queue.size(); i++) {
            queue.get(i).queuePosition = i + 1;
        }
        return queue;
    }

    @Transactional
    public Reservation create(Long bookId, Long userId, String notes) {
        if (reservations.existsByBookIdAndUserIdAndStatusIn(bookId, userId, ACTIVE)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You already have an active reservation for this book.");
        }
        Reservation r = new Reservation();
        r.bookId = bookId;
        r.userId = userId;
        r.status = "WAITING";
        r.reservedDate = today();
        r.notes = notes == null ? "" : notes.trim();
        Reservation saved = reservations.save(r);
        List<Reservation> q = queueForBook(bookId);
        saved.queuePosition = q.stream().filter(x -> Objects.equals(x.id, saved.id)).map(x -> x.queuePosition).findFirst().orElse(1);
        events.publish("booknest.book.reserved", Map.of(
            "reservationId", saved.id,
            "bookId", saved.bookId,
            "userId", saved.userId,
            "status", saved.status,
            "queuePosition", saved.queuePosition
        ));
        return saved;
    }

    @Transactional
    public Reservation cancel(Long id, Long actorId, boolean isStaff) {
        Reservation r = find(id);
        if (!isStaff && !Objects.equals(r.userId, actorId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only cancel your own reservations.");
        }
        if (!ACTIVE.contains(r.status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only active reservations can be cancelled.");
        }
        r.status = "CANCELLED";
        r.resolvedDate = today();
        Reservation saved = reservations.save(r);
        events.publish("booknest.reservation.cancelled", Map.of("reservationId", saved.id, "bookId", saved.bookId, "userId", saved.userId));
        return saved;
    }

    @Transactional
    public Reservation fulfill(Long id) {
        Reservation r = find(id);
        if (!ACTIVE.contains(r.status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only an active reservation can be fulfilled.");
        }
        r.status = "FULFILLED";
        r.resolvedDate = today();
        return reservations.save(r);
    }

    @Transactional
    public Reservation reject(Long id, String reason) {
        Reservation r = find(id);
        if (!ACTIVE.contains(r.status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only an active reservation can be rejected.");
        }
        r.status = "REJECTED";
        r.resolvedDate = today();
        if (reason != null) r.notes = reason.trim();
        return reservations.save(r);
    }

    /** Called by Kafka consumer when a copy of a book is returned. */
    @Transactional
    public Optional<Reservation> markNextReady(Long bookId) {
        List<Reservation> waiting = reservations.findByBookIdAndStatusInOrderByReservedDateAscIdAsc(bookId, List.of("WAITING"));
        if (waiting.isEmpty()) return Optional.empty();
        Reservation next = waiting.get(0);
        next.status = "READY";
        next.notifiedDate = today();
        return Optional.of(reservations.save(next));
    }

    private void assignQueuePositions(List<Reservation> all) {
        Map<Long, List<Reservation>> activeByBook = all.stream()
            .filter(r -> ACTIVE.contains(r.status))
            .collect(Collectors.groupingBy(r -> r.bookId));
        for (List<Reservation> group : activeByBook.values()) {
            group.sort(Comparator.comparing((Reservation r) -> r.reservedDate != null ? r.reservedDate : LocalDate.MIN)
                .thenComparing(r -> r.id != null ? r.id : 0L));
            for (int i = 0; i < group.size(); i++) {
                group.get(i).queuePosition = i + 1;
            }
        }
    }

    private Reservation find(Long id) {
        return reservations.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservation not found."));
    }

    private LocalDate today() {
        return LocalDate.now(zone);
    }
}
