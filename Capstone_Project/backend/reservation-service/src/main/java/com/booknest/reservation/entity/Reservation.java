package com.booknest.reservation.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "reservations")
public class Reservation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(name = "book_id", nullable = false)
    public Long bookId;

    @Column(name = "user_id", nullable = false)
    public Long userId;

    @Column(nullable = false, length = 20)
    public String status = "WAITING"; // WAITING, READY, FULFILLED, CANCELLED, REJECTED

    @Column(name = "reserved_date", nullable = false)
    public LocalDate reservedDate;

    @Column(name = "notified_date")
    public LocalDate notifiedDate;

    @Column(name = "resolved_date")
    public LocalDate resolvedDate;

    @Column(length = 300)
    public String notes;

    @Transient
    public int queuePosition;
}
