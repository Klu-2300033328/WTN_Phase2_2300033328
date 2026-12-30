package com.booknest.user.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public String name;
    @Column(unique = true, nullable = false)
    public String email;
    @JsonIgnore
    @Column(name = "password_hash")
    public String passwordHash;
    public String role;
    public boolean active = true;
    @Column(name = "student_id")
    public String studentId = "";
    public String department = "";
}
