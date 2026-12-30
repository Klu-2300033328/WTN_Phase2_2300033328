package com.booknest;

import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface Wishlist extends JpaRepository<WishlistItem, Long> {
    List<WishlistItem> findByUserId(Long userId);
    Optional<WishlistItem> findByUserIdAndBookId(Long userId, Long bookId);
    List<WishlistItem> findByBookId(Long bookId);
}
