package com.booknest.fine.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.booknest.fine.entity.FineRecord;
import com.booknest.fine.repository.FineRepository;
import com.booknest.fine.service.FineService.CalculateRequest;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class FineServiceTest {
    @Mock FineRepository fines;
    @Mock JdbcTemplate jdbc;

    FineService service;

    @BeforeEach
    void setUp() {
        service = new FineService(fines, jdbc, "Asia/Kolkata");
    }

    @Test
    void calculatesOverdueFineCorrectly() {
        when(fines.findByLoanId(10L)).thenReturn(Optional.empty());
        when(fines.save(any(FineRecord.class))).thenAnswer(inv -> inv.getArgument(0));

        FineRecord r = service.calculateAndSave(new CalculateRequest(
            10L, 1L, 2L, LocalDate.of(2026, 12, 1), LocalDate.of(2026, 12, 6), 5));

        assertEquals(5, r.daysOverdue);
        assertEquals(25, r.amount);
        assertEquals("UNPAID", r.status);
    }

    @Test
    void onTimeReturnHasZeroFine() {
        when(fines.findByLoanId(11L)).thenReturn(Optional.empty());
        when(fines.save(any(FineRecord.class))).thenAnswer(inv -> inv.getArgument(0));

        FineRecord r = service.calculateAndSave(new CalculateRequest(
            11L, 1L, 2L, LocalDate.of(2026, 12, 10), LocalDate.of(2026, 12, 8), 5));

        assertEquals(0, r.daysOverdue);
        assertEquals(0, r.amount);
        assertEquals("PAID", r.status);
    }

    @Test
    void cannotWaiveAlreadyPaidFine() {
        FineRecord paid = new FineRecord();
        paid.id = 3L;
        paid.status = "PAID";
        when(fines.findById(3L)).thenReturn(Optional.of(paid));

        assertThrows(ResponseStatusException.class, () -> service.waive(3L, "Goodwill"));
    }

    @Test
    void waiveSyncsLoansTableAndPreventsPayingWaivedFine() {
        FineRecord unpaid = new FineRecord();
        unpaid.id = 4L;
        unpaid.loanId = 44L;
        unpaid.amount = 25;
        unpaid.status = "UNPAID";
        when(fines.findById(4L)).thenReturn(Optional.of(unpaid));
        when(fines.save(any(FineRecord.class))).thenAnswer(inv -> inv.getArgument(0));

        FineRecord waived = service.waive(4L, "First-time waiver");
        assertEquals("WAIVED", waived.status);
        assertEquals("First-time waiver", waived.waivedReason);
        assertNotNull(waived.paidDate);
        verify(jdbc).update(eq("UPDATE loans SET fine_paid = ?, fine_paid_date = ? WHERE id = ?"),
            eq(true), any(java.sql.Date.class), eq(44L));

        assertThrows(ResponseStatusException.class, () -> service.payById(4L));
    }
}
