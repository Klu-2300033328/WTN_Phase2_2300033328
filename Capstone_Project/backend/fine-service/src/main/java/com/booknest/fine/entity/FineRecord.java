package com.booknest.fine.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "fines")
public class FineRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(name = "loan_id", unique = true, nullable = false)
    public Long loanId;

    @Column(name = "user_id", nullable = false)
    public Long userId;

    @Column(name = "book_id", nullable = false)
    public Long bookId;

    @Column(name = "due_date")
    public LocalDate dueDate;

    @Column(name = "returned_date")
    public LocalDate returnedDate;

    @Column(name = "days_overdue", nullable = false)
    public int daysOverdue;

    @Column(name = "rate_per_day", nullable = false)
    public int ratePerDay;

    @Column(nullable = false)
    public int amount;

    @Column(nullable = false, length = 20)
    public String status = "UNPAID"; // UNPAID, PAID, WAIVED

    @Column(name = "paid_date")
    public LocalDate paidDate;

    @Column(name = "waived_reason", length = 300)
    public String waivedReason;
}
