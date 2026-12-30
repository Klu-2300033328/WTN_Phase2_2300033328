package com.booknest;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity @Table(name = "loans")
public class Loan {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    public Long bookId, userId;
    public String status;
    @Column(name = "loan_date") public LocalDate date;
    public LocalDate due, returned;
    public Boolean finePaid = false;
    public LocalDate finePaidDate;
    @Transient public long fine;
    @Transient public long daysOverdue;
    @Transient public int queuePosition;
}
