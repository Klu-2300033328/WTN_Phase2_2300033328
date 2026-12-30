package com.booknest.fine.controller;

import com.booknest.fine.entity.FineRecord;
import com.booknest.fine.service.FineService;
import com.booknest.fine.service.FineService.CalculateRequest;
import com.booknest.fine.service.FineService.WaiveRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@Tag(name = "Fines", description = "Overdue fine calculation, history, payment, and waivers")
public class FineController {
    private static final String STAFF = "hasAnyRole('LIBRARIAN','ADMIN')";
    private final FineService fineService;

    public FineController(FineService fineService) {
        this.fineService = fineService;
    }

    @GetMapping("/fines")
    @Operation(summary = "List fines (staff see all; students see their own)")
    public List<FineRecord> list(Authentication auth) {
        return fineService.listForRole(Long.valueOf(auth.getName()), isStaff(auth));
    }

    @GetMapping("/fines/summary")
    @Operation(summary = "Get totals for unpaid, paid, and waived fines")
    public Map<String, Object> summary(Authentication auth) {
        return fineService.summary(Long.valueOf(auth.getName()), isStaff(auth));
    }

    @GetMapping("/fines/student/{userId}")
    @PreAuthorize("hasAnyRole('LIBRARIAN','ADMIN') or #userId.toString() == authentication.name")
    @Operation(summary = "Get fine history for a specific student")
    public List<FineRecord> byStudent(@PathVariable Long userId) {
        return fineService.forStudent(userId);
    }

    @GetMapping("/fines/loan/{loanId}")
    @Operation(summary = "Get fine record for a loan")
    public FineRecord byLoan(@PathVariable Long loanId, Authentication auth) {
        FineRecord record = fineService.byLoanId(loanId).orElse(null);
        if (record != null && !isStaff(auth) && !record.userId.equals(Long.valueOf(auth.getName()))) {
            throw new org.springframework.security.access.AccessDeniedException("You do not have permission to view this fine.");
        }
        return record;
    }

    @PostMapping("/fines/calculate")
    @PreAuthorize(STAFF)
    @Operation(summary = "Calculate and persist an overdue fine for a loan")
    public FineRecord calculate(@Valid @RequestBody CalculateRequest request) {
        return fineService.calculateAndSave(request);
    }

    @PutMapping("/fines/{id}/pay")
    @PreAuthorize(STAFF)
    @Operation(summary = "Mark a fine record as paid")
    public FineRecord pay(@PathVariable Long id) {
        return fineService.payById(id);
    }

    @PutMapping("/fines/{id}/waive")
    @PreAuthorize(STAFF)
    @Operation(summary = "Waive an unpaid fine with a reason")
    public FineRecord waive(@PathVariable Long id, @Valid @RequestBody WaiveRequest request) {
        return fineService.waive(id, request.reason());
    }

    @PutMapping("/loans/{loanId}/pay-fine")
    @PreAuthorize(STAFF)
    @Operation(summary = "Mark loan fine as paid (preserves frontend API contract)")
    public Map<String, Object> payLoanFine(@PathVariable Long loanId) {
        return fineService.payByLoanId(loanId);
    }

    private static boolean isStaff(Authentication auth) {
        return auth.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("ROLE_LIBRARIAN") || a.getAuthority().equals("ROLE_ADMIN"));
    }
}
