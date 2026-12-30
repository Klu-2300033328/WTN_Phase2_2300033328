package com.booknest.fine.repository;

import com.booknest.fine.entity.FineRecord;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FineRepository extends JpaRepository<FineRecord, Long> {
    Optional<FineRecord> findByLoanId(Long loanId);
    List<FineRecord> findByUserId(Long userId);
    List<FineRecord> findByStatus(String status);
}
