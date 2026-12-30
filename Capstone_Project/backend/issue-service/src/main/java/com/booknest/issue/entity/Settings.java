package com.booknest.issue.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "settings")
public class Settings {
    @Id
    public Long id = 1L;

    @Column(name = "loan_days")
    public int loanDays = 14;

    @Column(name = "fine_per_day")
    public int finePerDay = 5;
}
