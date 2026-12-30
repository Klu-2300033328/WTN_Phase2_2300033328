package com.booknest.book.repository;

import com.booknest.book.entity.CartItem;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CartRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUserId(Long userId);
    List<CartItem> findByBookId(Long bookId);
    Optional<CartItem> findByUserIdAndBookId(Long userId, Long bookId);
}
