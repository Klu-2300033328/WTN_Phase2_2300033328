package com.booknest;

import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface Loans extends JpaRepository<Loan, Long> {
    List<Loan> findByUserId(Long userId);
    List<Loan> findByBookId(Long bookId);
    long countByBookIdAndStatus(Long bookId, String status);
    boolean existsByBookIdAndUserIdAndStatusIn(Long bookId, Long userId, List<String> statuses);
}
