package com.booknest.issue.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.booknest.issue.entity.Loan;
import com.booknest.issue.entity.Settings;
import com.booknest.issue.kafka.LoanEventPublisher;
import com.booknest.issue.repository.LoanRepository;
import com.booknest.issue.repository.SettingsRepository;
import com.booknest.issue.service.IssueService.StatusUpdateRequest;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.function.Supplier;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.cloud.client.circuitbreaker.CircuitBreaker;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class IssueServiceTest {
    @Mock LoanRepository loans;
    @Mock SettingsRepository settings;
    @Mock LoanEventPublisher events;
    @Mock RestClient.Builder restBuilder;
    @Mock RestClient restClient;
    @Mock CircuitBreakerFactory<?, ?> cbFactory;

    IssueService service;

    @BeforeEach
    void setUp() {
        when(restBuilder.build()).thenReturn(restClient);
        service = new IssueService(loans, settings, events, restBuilder, cbFactory, "Asia/Kolkata");
    }

    @Test
    void markReturnedSetsReturnDateAndCalculatesFine() {
        Loan l = new Loan();
        l.id = 1L;
        l.bookId = 2L;
        l.userId = 3L;
        l.status = "issued";
        l.due = LocalDate.now().minusDays(4);

        Settings s = new Settings();
        s.loanDays = 14;
        s.finePerDay = 5;

        when(loans.findById(1L)).thenReturn(Optional.of(l));
        when(settings.findById(1L)).thenReturn(Optional.of(s));
        when(loans.save(any(Loan.class))).thenAnswer(inv -> inv.getArgument(0));

        Loan result = service.move(1L, new StatusUpdateRequest("returned", null), null);
        assertEquals("returned", result.status);
        assertNotNull(result.returned);
        assertTrue(result.daysOverdue >= 3);
        assertEquals(result.daysOverdue * 5, result.fine);
        verify(events).publish(eq("booknest.book.returned"), any());
    }

    @Test
    void extendDueRejectsPastDate() {
        Loan l = new Loan();
        l.id = 2L;
        l.status = "issued";
        when(loans.findById(2L)).thenReturn(Optional.of(l));

        assertThrows(ResponseStatusException.class,
            () -> service.updateDue(2L, LocalDate.now().minusDays(2)));
    }

    @Test
    void studentCannotCancelIssuedLoan() {
        Loan l = new Loan();
        l.id = 3L;
        l.userId = 9L;
        l.status = "issued";
        when(loans.findById(3L)).thenReturn(Optional.of(l));

        assertThrows(ResponseStatusException.class, () -> service.cancel(3L, 9L, false));
    }

    @Test
    @SuppressWarnings("unchecked")
    void approveLoanFailsSafelyWhenBookServiceUnavailable() {
        Loan l = new Loan();
        l.id = 4L;
        l.bookId = 2L;
        l.status = "requested";
        CircuitBreaker cb = mock(CircuitBreaker.class);
        when(loans.findById(4L)).thenReturn(Optional.of(l));
        when(settings.findById(1L)).thenReturn(Optional.of(new Settings()));
        when(cbFactory.create("bookService")).thenReturn(cb);
        when(cb.run(any(Supplier.class), any(Function.class))).thenAnswer(inv -> {
            Function<Throwable, Map<String, Object>> fallback = inv.getArgument(1);
            return fallback.apply(new RuntimeException("book-service down"));
        });

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
            () -> service.move(4L, new StatusUpdateRequest("issued", null), null));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, ex.getStatusCode());
    }

    @Test
    @SuppressWarnings("unchecked")
    void buildReportsTreatsNullCategoryAsUncategorized() {
        CircuitBreaker cb = mock(CircuitBreaker.class);
        Map<String, Object> bookWithNullCat = new java.util.HashMap<>();
        bookWithNullCat.put("id", 1L);
        bookWithNullCat.put("title", "No Cat Book");
        bookWithNullCat.put("author", "Anon");
        bookWithNullCat.put("category", null);
        bookWithNullCat.put("copies", 2);

        when(settings.findById(1L)).thenReturn(Optional.of(new Settings()));
        when(loans.findAll()).thenReturn(List.of());
        when(cbFactory.create(anyString())).thenReturn(cb);
        when(cb.run(any(Supplier.class), any(Function.class)))
            .thenReturn(List.of(bookWithNullCat))
            .thenReturn(List.of())
            .thenReturn(List.of());

        Map<String, Object> report = service.buildReports(null);
        List<Map<String, Object>> breakdown = (List<Map<String, Object>>) report.get("categoryBreakdown");
        assertEquals(1, breakdown.size());
        assertEquals("Uncategorized", breakdown.get(0).get("category"));
    }
}
