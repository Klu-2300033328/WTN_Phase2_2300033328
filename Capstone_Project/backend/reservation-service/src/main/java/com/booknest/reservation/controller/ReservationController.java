package com.booknest.reservation.controller;

import com.booknest.reservation.entity.Reservation;
import com.booknest.reservation.service.ReservationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reservations")
@Tag(name = "Reservations", description = "FIFO book reservation queue management")
public class ReservationController {
    record CreateRequest(@NotNull Long bookId, @Size(max = 300) String notes) {}
    record RejectRequest(@Size(max = 300) String reason) {}

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @GetMapping
    @Operation(summary = "List reservations (staff see all; students see their own)")
    public List<Reservation> list(Authentication auth) {
        return reservationService.listForRole(Long.valueOf(auth.getName()), isStaff(auth));
    }

    @GetMapping("/book/{bookId}")
    @Operation(summary = "View active FIFO queue for a book")
    public List<Reservation> queueForBook(@PathVariable Long bookId) {
        return reservationService.queueForBook(bookId);
    }

    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Reserve a book")
    public Reservation create(@Valid @RequestBody CreateRequest request, Authentication auth) {
        return reservationService.create(request.bookId(), Long.valueOf(auth.getName()), request.notes());
    }

    @PutMapping("/{id}/cancel")
    @Operation(summary = "Cancel a reservation (student own / staff any)")
    public Reservation cancel(@PathVariable Long id, Authentication auth) {
        return reservationService.cancel(id, Long.valueOf(auth.getName()), isStaff(auth));
    }

    @PutMapping("/{id}/fulfill")
    @PreAuthorize("hasAnyRole('LIBRARIAN','ADMIN')")
    @Operation(summary = "Mark a reservation fulfilled when issuing book")
    public Reservation fulfill(@PathVariable Long id) {
        return reservationService.fulfill(id);
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('LIBRARIAN','ADMIN')")
    @Operation(summary = "Reject an active reservation")
    public Reservation reject(@PathVariable Long id, @Valid @RequestBody(required = false) RejectRequest request) {
        return reservationService.reject(id, request == null ? null : request.reason());
    }

    private static boolean isStaff(Authentication auth) {
        return auth.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("ROLE_LIBRARIAN") || a.getAuthority().equals("ROLE_ADMIN"));
    }
}
