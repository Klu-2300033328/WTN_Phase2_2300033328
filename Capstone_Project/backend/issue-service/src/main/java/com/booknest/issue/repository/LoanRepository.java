package com.booknest.issue.repository;

import com.booknest.issue.entity.Loan;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LoanRepository extends JpaRepository<Loan, Long> {
    List<Loan> findByUserId(Long userId);
    List<Loan> findByBookId(Long bookId);
    long countByBookIdAndStatus(Long bookId, String status);
    boolean existsByBookIdAndUserIdAndStatusIn(Long bookId, Long userId, List<String> statuses);
}
