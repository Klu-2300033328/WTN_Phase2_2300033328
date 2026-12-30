package com.booknest;

import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface Carts extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUserId(Long userId);
    Optional<CartItem> findByUserIdAndBookId(Long userId, Long bookId);
    List<CartItem> findByBookId(Long bookId);
}
