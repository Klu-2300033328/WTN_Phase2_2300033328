package com.booknest.book.repository;

import com.booknest.book.entity.WishlistItem;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WishlistRepository extends JpaRepository<WishlistItem, Long> {
    List<WishlistItem> findByUserId(Long userId);
    List<WishlistItem> findByBookId(Long bookId);
    Optional<WishlistItem> findByUserIdAndBookId(Long userId, Long bookId);
}
