package com.booknest;

import jakarta.persistence.*;

@Entity @Table(name = "settings")
public class Settings {
    @Id public Long id = 1L;
    public int loanDays = 14;
    public int finePerDay = 5;
}
