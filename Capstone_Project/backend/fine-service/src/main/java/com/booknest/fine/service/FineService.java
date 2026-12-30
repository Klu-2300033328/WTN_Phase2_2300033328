package com.booknest.fine.service;

import com.booknest.fine.entity.FineRecord;
import com.booknest.fine.repository.FineRepository;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class FineService {
    public record CalculateRequest(
        @NotNull Long loanId,
        @NotNull Long userId,
        @NotNull Long bookId,
        @NotNull LocalDate dueDate,
        LocalDate returnedDate,
        @Min(0) Integer ratePerDay
    ) {}

    public record WaiveRequest(@NotBlank @Size(max = 300) String reason) {}

    private final FineRepository fines;
    private final JdbcTemplate jdbc;
    private final ZoneId zone;

    public FineService(FineRepository fines, JdbcTemplate jdbc,
                       @Value("${app.zone:Asia/Kolkata}") String zone) {
        this.fines = fines;
        this.jdbc = jdbc;
        this.zone = ZoneId.of(zone);
    }

    public List<FineRecord> listForRole(Long userId, boolean isStaff) {
        return isStaff ? fines.findAll() : fines.findByUserId(userId);
    }

    public List<FineRecord> forStudent(Long studentId) {
        return fines.findByUserId(studentId);
    }

    public Optional<FineRecord> byLoanId(Long loanId) {
        return fines.findByLoanId(loanId);
    }

    public Map<String, Object> summary(Long userId, boolean isStaff) {
        List<FineRecord> list = listForRole(userId, isStaff);
        long total = list.stream().mapToLong(f -> f.amount).sum();
        long unpaid = list.stream().filter(f -> "UNPAID".equals(f.status)).mapToLong(f -> f.amount).sum();
        long paid = list.stream().filter(f -> "PAID".equals(f.status)).mapToLong(f -> f.amount).sum();
        long waived = list.stream().filter(f -> "WAIVED".equals(f.status)).mapToLong(f -> f.amount).sum();
        return Map.of(
            "count", list.size(),
            "totalAmount", total,
            "unpaidAmount", unpaid,
            "paidAmount", paid,
            "waivedAmount", waived
        );
    }

    @Transactional
    public FineRecord calculateAndSave(CalculateRequest in) {
        int rate = in.ratePerDay() != null ? in.ratePerDay() : defaultRate();
        LocalDate end = in.returnedDate() != null ? in.returnedDate() : today();
        long lateDays = end.isAfter(in.dueDate()) ? ChronoUnit.DAYS.between(in.dueDate(), end) : 0;
        int amount = (int) (lateDays * rate);

        FineRecord record = fines.findByLoanId(in.loanId()).orElseGet(FineRecord::new);
        record.loanId = in.loanId();
        record.userId = in.userId();
        record.bookId = in.bookId();
        record.dueDate = in.dueDate();
        record.returnedDate = in.returnedDate();
        record.daysOverdue = (int) lateDays;
        record.ratePerDay = rate;
        if (!"PAID".equals(record.status) && !"WAIVED".equals(record.status)) {
            record.amount = amount;
            record.status = amount > 0 ? "UNPAID" : "PAID";
        }
        return fines.save(record);
    }

    @Transactional
    public FineRecord payById(Long id) {
        FineRecord f = fines.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Fine record not found."));
        return markPaid(f);
    }

    /** Preserves exact existing frontend endpoint PUT /api/loans/{loanId}/pay-fine. */
    @Transactional
    public Map<String, Object> payByLoanId(Long loanId) {
        FineRecord f = fines.findByLoanId(loanId).orElseGet(() -> syncFineFromLoanRow(loanId));
        FineRecord paid = markPaid(f);
        // Keep loans table synchronized for backward compatibility with /api/state
        syncLoanFinePaid(loanId, paid.paidDate);
        return Map.of(
            "id", loanId,
            "loanId", loanId,
            "fine", paid.amount,
            "finePaid", true,
            "finePaidDate", paid.paidDate.toString(),
            "status", paid.status
        );
    }

    @Transactional
    public FineRecord waive(Long id, String reason) {
        FineRecord f = fines.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Fine record not found."));
        if ("PAID".equals(f.status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot waive a fine that has already been paid.");
        }
        f.status = "WAIVED";
        f.waivedReason = reason.trim();
        f.paidDate = today();
        FineRecord saved = fines.save(f);
        syncLoanFinePaid(saved.loanId, saved.paidDate);
        return saved;
    }

    private FineRecord markPaid(FineRecord f) {
        if (f.amount <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This loan has no fine to settle.");
        }
        if ("PAID".equals(f.status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fine is already marked as paid.");
        }
        if ("WAIVED".equals(f.status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot pay a fine that has already been waived.");
        }
        f.status = "PAID";
        f.paidDate = today();
        return fines.save(f);
    }

    private void syncLoanFinePaid(Long loanId, LocalDate settledDate) {
        try {
            jdbc.update("UPDATE loans SET fine_paid = ?, fine_paid_date = ? WHERE id = ?",
                true, java.sql.Date.valueOf(settledDate), loanId);
        } catch (Exception ignored) {
            // Safe when running unit tests without loans table
        }
    }

    private FineRecord syncFineFromLoanRow(Long loanId) {
        List<Map<String, Object>> rows = jdbc.queryForList(
            "SELECT id, user_id, book_id, due, returned FROM loans WHERE id = ?", loanId);
        if (rows.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan record not found.");
        }
        Map<String, Object> r = rows.get(0);
        LocalDate due = toLocalDate(r.get("due"));
        LocalDate returned = toLocalDate(r.get("returned"));
        if (due == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This loan has no due date or fine.");
        }
        return calculateAndSave(new CalculateRequest(
            loanId,
            ((Number) r.get("user_id")).longValue(),
            ((Number) r.get("book_id")).longValue(),
            due,
            returned,
            defaultRate()
        ));
    }

    private static LocalDate toLocalDate(Object val) {
        if (val == null) return null;
        if (val instanceof LocalDate ld) return ld;
        if (val instanceof java.sql.Date d) return d.toLocalDate();
        if (val instanceof java.sql.Timestamp ts) return ts.toLocalDateTime().toLocalDate();
        return LocalDate.parse(String.valueOf(val));
    }

    private int defaultRate() {
        try {
            Integer rate = jdbc.queryForObject("SELECT fine_per_day FROM settings WHERE id = 1", Integer.class);
            return rate != null ? rate : 5;
        } catch (Exception e) {
            return 5;
        }
    }

    private LocalDate today() {
        return LocalDate.now(zone);
    }
}
