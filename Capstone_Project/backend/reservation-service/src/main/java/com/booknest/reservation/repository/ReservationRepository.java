package com.booknest.reservation.repository;

import com.booknest.reservation.entity.Reservation;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findByUserId(Long userId);
    List<Reservation> findByBookIdAndStatusInOrderByReservedDateAscIdAsc(Long bookId, List<String> statuses);
    boolean existsByBookIdAndUserIdAndStatusIn(Long bookId, Long userId, List<String> statuses);
}
