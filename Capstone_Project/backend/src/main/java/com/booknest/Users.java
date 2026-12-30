package com.booknest;

import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface Users extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
}
