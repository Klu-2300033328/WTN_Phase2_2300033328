package com.booknest.issue.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "loans")
public class Loan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(name = "book_id")
    public Long bookId;

    @Column(name = "user_id")
    public Long userId;

    public String status;

    @Column(name = "loan_date")
    public LocalDate date;

    public LocalDate due;
    public LocalDate returned;

    @Column(name = "fine_paid")
    public Boolean finePaid = false;

    @Column(name = "fine_paid_date")
    public LocalDate finePaidDate;

    @Transient public long fine;
    @Transient public long daysOverdue;
    @Transient public int queuePosition;
}
