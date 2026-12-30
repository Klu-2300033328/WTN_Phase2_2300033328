package com.booknest.issue.controller;

import com.booknest.issue.entity.Loan;
import com.booknest.issue.entity.Settings;
import com.booknest.issue.service.IssueService;
import com.booknest.issue.service.IssueService.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@Tag(name = "Issues, Loans, Reports & State", description = "Borrowing, issuing, returning, due dates, reports, and frontend /api/state aggregator")
public class IssueController {
    private static final String STAFF = "hasAnyRole('LIBRARIAN','ADMIN')";
    private final IssueService issueService;

    public IssueController(IssueService issueService) {
        this.issueService = issueService;
    }

    @GetMapping("/state")
    @Operation(summary = "Aggregated role-scoped state (preserves existing React frontend contract)")
    public Map<String, Object> state(
        Authentication auth,
        @RequestHeader(value = "Authorization", required = false) String authHeader
    ) {
        Long uid = auth == null ? null : Long.valueOf(auth.getName());
        boolean staff = auth != null && isStaff(auth);
        return issueService.buildState(uid, staff, authHeader);
    }

    @GetMapping("/loans")
    @Operation(summary = "List loans (staff see all; students see their own)")
    public List<Loan> list(Authentication auth) {
        return issueService.listLoans(Long.valueOf(auth.getName()), isStaff(auth));
    }

    @GetMapping("/loans/book/{bookId}/counts")
    @Operation(summary = "Internal availability counts for BookService")
    public Map<String, Long> bookCounts(@PathVariable Long bookId) {
        return issueService.bookCounts(bookId);
    }

    @PostMapping("/loans")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Student requests or reserves a book")
    public Loan request(
        @Valid @RequestBody BorrowRequest request,
        Authentication auth,
        @RequestHeader(value = "Authorization", required = false) String authHeader
    ) {
        return issueService.requestOrReserve(request.bookId(), Long.valueOf(auth.getName()), authHeader);
    }

    @PostMapping("/loans/issue")
    @PreAuthorize(STAFF)
    @Operation(summary = "Librarian/Admin issues a book directly to an active student")
    public Loan issueDirect(
        @Valid @RequestBody IssueDirectRequest request,
        @RequestHeader(value = "Authorization", required = false) String authHeader
    ) {
        return issueService.issueDirect(request, authHeader);
    }

    @PutMapping("/loans/{loanId}")
    @PreAuthorize(STAFF)
    @Operation(summary = "Approve, reject, or mark a loan returned")
    public Loan move(
        @PathVariable Long loanId,
        @Valid @RequestBody StatusUpdateRequest request,
        @RequestHeader(value = "Authorization", required = false) String authHeader
    ) {
        return issueService.move(loanId, request, authHeader);
    }

    @PutMapping("/loans/{loanId}/due")
    @PreAuthorize(STAFF)
    @Operation(summary = "Extend due date for an issued book")
    public Loan extendDue(@PathVariable Long loanId, @Valid @RequestBody DueDateRequest request) {
        return issueService.updateDue(loanId, request.due());
    }

    @DeleteMapping("/loans/{loanId}")
    @Operation(summary = "Cancel a pending request or reservation")
    public void cancel(@PathVariable Long loanId, Authentication auth) {
        issueService.cancel(loanId, Long.valueOf(auth.getName()), isStaff(auth));
    }

    @GetMapping("/reports")
    @PreAuthorize(STAFF)
    @Operation(summary = "Generate comprehensive library report")
    public Map<String, Object> reports(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        return issueService.buildReports(authHeader);
    }

    @GetMapping("/settings")
    public Settings getSettings() {
        return issueService.rules();
    }

    @PutMapping("/settings")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update default loan days and daily fine rate")
    public Settings saveSettings(@Valid @RequestBody SettingsRequest request) {
        return issueService.saveSettings(request);
    }

    private static boolean isStaff(Authentication auth) {
        return auth.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("ROLE_LIBRARIAN") || a.getAuthority().equals("ROLE_ADMIN"));
    }
}
