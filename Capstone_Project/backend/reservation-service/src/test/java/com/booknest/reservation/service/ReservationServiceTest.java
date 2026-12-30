package com.booknest.reservation.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.booknest.reservation.entity.Reservation;
import com.booknest.reservation.kafka.ReservationEventPublisher;
import com.booknest.reservation.repository.ReservationRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {
    @Mock ReservationRepository reservations;
    @Mock ReservationEventPublisher events;

    ReservationService service;

    @BeforeEach
    void setUp() {
        service = new ReservationService(reservations, events, "Asia/Kolkata");
    }

    @Test
    void preventsDuplicateActiveReservation() {
        when(reservations.existsByBookIdAndUserIdAndStatusIn(eq(1L), eq(2L), any())).thenReturn(true);
        assertThrows(ResponseStatusException.class, () -> service.create(1L, 2L, ""));
    }

    @Test
    void studentCannotCancelAnotherStudentsReservation() {
        Reservation r = new Reservation();
        r.id = 99L;
        r.userId = 2L;
        r.status = "WAITING";
        when(reservations.findById(99L)).thenReturn(Optional.of(r));

        assertThrows(ResponseStatusException.class, () -> service.cancel(99L, 3L, false));
    }

    @Test
    void markNextReadyPromotesFirstQueuedReservation() {
        Reservation first = new Reservation();
        first.id = 1L;
        first.bookId = 5L;
        first.status = "WAITING";
        first.reservedDate = LocalDate.of(2026, 12, 1);

        when(reservations.findByBookIdAndStatusInOrderByReservedDateAscIdAsc(5L, List.of("WAITING")))
            .thenReturn(List.of(first));
        when(reservations.save(any(Reservation.class))).thenAnswer(inv -> inv.getArgument(0));

        Optional<Reservation> ready = service.markNextReady(5L);
        assertTrue(ready.isPresent());
        assertEquals("READY", ready.get().status);
        assertNotNull(ready.get().notifiedDate);
    }
}
