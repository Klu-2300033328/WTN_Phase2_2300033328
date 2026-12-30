package com.booknest.issue.service;

import com.booknest.issue.entity.Loan;
import com.booknest.issue.entity.Settings;
import com.booknest.issue.kafka.LoanEventPublisher;
import com.booknest.issue.repository.LoanRepository;
import com.booknest.issue.repository.SettingsRepository;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
public class IssueService {
    public record BorrowRequest(@NotNull Long bookId) {}
    public record IssueDirectRequest(@NotNull Long bookId, @NotNull Long userId, LocalDate due) {}
    public record StatusUpdateRequest(@NotBlank String status, LocalDate due) {}
    public record DueDateRequest(@NotNull LocalDate due) {}
    public record SettingsRequest(@NotNull @Min(1) @Max(180) Integer loanDays, @NotNull @Min(0) @Max(1000) Integer finePerDay) {}

    private final LoanRepository loans;
    private final SettingsRepository settings;
    private final LoanEventPublisher events;
    private final RestClient restClient;
    private final CircuitBreakerFactory<?, ?> cbFactory;
    private final ZoneId zone;

    public IssueService(LoanRepository loans, SettingsRepository settings, LoanEventPublisher events,
                        RestClient.Builder restClientBuilder, CircuitBreakerFactory<?, ?> cbFactory,
                        @Value("${app.zone:Asia/Kolkata}") String zone) {
        this.loans = loans;
        this.settings = settings;
        this.events = events;
        this.restClient = restClientBuilder.build();
        this.cbFactory = cbFactory;
        this.zone = ZoneId.of(zone);
    }

    public Settings rules() {
        return settings.findById(1L).orElseGet(() -> settings.save(new Settings()));
    }

    @Transactional
    public Settings saveSettings(SettingsRequest in) {
        Settings s = rules();
        s.loanDays = in.loanDays();
        s.finePerDay = in.finePerDay();
        return settings.save(s);
    }

    public Map<String, Long> bookCounts(Long bookId) {
        return Map.of(
            "issued", loans.countByBookIdAndStatus(bookId, "issued"),
            "reserved", loans.countByBookIdAndStatus(bookId, "reserved"),
            "requested", loans.countByBookIdAndStatus(bookId, "requested")
        );
    }

    public List<Loan> listLoans(Long userId, boolean isStaff) {
        List<Loan> all = loans.findAll();
        Map<Long, Integer> q = computeQueue(all);
        Settings r = rules();
        List<Loan> visible = isStaff ? all : all.stream().filter(l -> Objects.equals(l.userId, userId)).toList();
        visible.forEach(l -> enrichLoan(l, r, q.getOrDefault(l.id, 0)));
        return visible;
    }

    @Transactional
    public Loan requestOrReserve(Long bookId, Long userId, String authHeader) {
        Map<String, Object> book = fetchBook(bookId, authHeader);
        if (book == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Book not found.");
        if (loans.existsByBookIdAndUserIdAndStatusIn(bookId, userId, List.of("requested", "reserved", "issued"))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You already have this book borrowed, requested, or reserved.");
        }
        int totalCopies = toInt(book.get("copies"));
        long issued = loans.countByBookIdAndStatus(bookId, "issued");

        Loan l = new Loan();
        l.bookId = bookId;
        l.userId = userId;
        l.status = totalCopies > issued ? "requested" : "reserved";
        l.date = today();
        l.finePaid = false;
        Loan saved = loans.save(l);

        if ("reserved".equals(saved.status)) {
            events.publish("booknest.book.reserved", Map.of("loanId", saved.id, "bookId", bookId, "userId", userId));
        }
        enrichLoan(saved, rules(), computeQueue(loans.findAll()).getOrDefault(saved.id, 0));
        return saved;
    }

    @Transactional
    public Loan issueDirect(IssueDirectRequest in, String authHeader) {
        Map<String, Object> book = fetchBook(in.bookId(), authHeader);
        if (book == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Book not found.");
        Map<String, Object> student = fetchUser(in.userId(), authHeader);
        if (student == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student account not found.");
        if (Boolean.FALSE.equals(student.get("active"))) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot issue a book to an inactive account.");
        if (!"student".equals(student.get("role"))) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Books can only be issued to student accounts.");
        if (loans.existsByBookIdAndUserIdAndStatusIn(in.bookId(), in.userId(), List.of("issued"))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Student already has a copy of this book issued.");
        }
        int totalCopies = toInt(book.get("copies"));
        long issued = loans.countByBookIdAndStatus(in.bookId(), "issued");
        if (totalCopies <= issued) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No copies are currently available.");

        LocalDate dueDate = in.due() != null ? in.due() : today().plusDays(rules().loanDays);
        if (dueDate.isBefore(today())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Due date cannot be in the past.");

        Loan existing = loans.findByBookId(in.bookId()).stream()
            .filter(l -> Objects.equals(l.userId, in.userId()) && ("requested".equals(l.status) || "reserved".equals(l.status)))
            .findFirst().orElse(null);

        Loan l = existing != null ? existing : new Loan();
        l.bookId = in.bookId();
        l.userId = in.userId();
        l.status = "issued";
        l.date = today();
        l.due = dueDate;
        l.returned = null;
        l.finePaid = false;
        l.finePaidDate = null;
        Loan saved = loans.save(l);

        events.publish("booknest.book.issued", Map.of(
            "loanId", saved.id, "bookId", saved.bookId, "userId", saved.userId, "dueDate", saved.due.toString()
        ));
        enrichLoan(saved, rules(), 0);
        return saved;
    }

    @Transactional
    public Loan move(Long loanId, StatusUpdateRequest in, String authHeader) {
        Loan l = loans.findById(loanId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan record not found."));
        boolean pending = "requested".equals(l.status) || "reserved".equals(l.status);
        Settings r = rules();

        switch (in.status()) {
            case "issued" -> {
                if (!pending) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only a pending request or reservation can be approved.");
                Map<String, Object> book = fetchBook(l.bookId, authHeader);
                if (book == null) {
                    throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Unable to verify book availability right now. Please try again.");
                }
                if (toInt(book.get("copies")) <= loans.countByBookIdAndStatus(l.bookId, "issued")) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No copy is available yet.");
                }
                LocalDate dueDate = in.due() != null ? in.due() : today().plusDays(r.loanDays);
                if (dueDate.isBefore(today())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Due date cannot be in the past.");
                l.due = dueDate;
                l.finePaid = false;
                l.status = "issued";
                Loan saved = loans.save(l);
                events.publish("booknest.book.issued", Map.of(
                    "loanId", saved.id, "bookId", saved.bookId, "userId", saved.userId, "dueDate", saved.due.toString()
                ));
                enrichLoan(saved, r, 0);
                return saved;
            }
            case "rejected" -> {
                if (!pending) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only a pending request or reservation can be rejected.");
                l.status = "rejected";
            }
            case "returned" -> {
                if (!"issued".equals(l.status)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only an issued book can be marked returned.");
                l.returned = today();
                l.status = "returned";
                Loan saved = loans.save(l);
                enrichLoan(saved, r, 0);
                Map<String, Object> evt = new LinkedHashMap<>();
                evt.put("loanId", saved.id);
                evt.put("bookId", saved.bookId);
                evt.put("userId", saved.userId);
                evt.put("dueDate", saved.due == null ? null : saved.due.toString());
                evt.put("returnedDate", saved.returned.toString());
                evt.put("finePerDay", r.finePerDay);
                events.publish("booknest.book.returned", evt);
                return saved;
            }
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown loan status.");
        }
        Loan saved = loans.save(l);
        enrichLoan(saved, r, 0);
        return saved;
    }

    @Transactional
    public Loan updateDue(Long loanId, LocalDate newDue) {
        Loan l = loans.findById(loanId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan record not found."));
        if (!"issued".equals(l.status)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Due date can only be changed for issued books.");
        if (newDue.isBefore(today())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New due date cannot be in the past.");
        l.due = newDue;
        Loan saved = loans.save(l);
        enrichLoan(saved, rules(), 0);
        return saved;
    }

    @Transactional
    public void cancel(Long loanId, Long actorId, boolean isStaff) {
        Loan l = loans.findById(loanId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan record not found."));
        if (!isStaff && !Objects.equals(l.userId, actorId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only cancel your own requests or reservations.");
        }
        if (!"requested".equals(l.status) && !"reserved".equals(l.status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only pending requests or reservations can be cancelled.");
        }
        loans.delete(l);
    }

    /** Backward-compatible aggregator endpoint GET /api/state for the existing React frontend. */
    @SuppressWarnings("unchecked")
    public Map<String, Object> buildState(Long userId, boolean isStaff, String authHeader) {
        Settings r = rules();
        List<Map<String, Object>> booksList = new ArrayList<>(fetchList("bookService", "http://book-service/api/books", authHeader));
        List<Map<String, Object>> categoriesList = new ArrayList<>(fetchList("bookService", "http://book-service/api/categories", authHeader));
        List<Loan> allLoans = loans.findAll();

        // Compute per-book availability counts
        Map<Long, Long> issuedMap = new HashMap<>();
        Map<Long, Long> reservedMap = new HashMap<>();
        Map<Long, Long> requestedMap = new HashMap<>();
        for (Loan l : allLoans) {
            if (l.bookId == null) continue;
            if ("issued".equals(l.status)) issuedMap.put(l.bookId, issuedMap.getOrDefault(l.bookId, 0L) + 1L);
            else if ("reserved".equals(l.status)) reservedMap.put(l.bookId, reservedMap.getOrDefault(l.bookId, 0L) + 1L);
            else if ("requested".equals(l.status)) requestedMap.put(l.bookId, requestedMap.getOrDefault(l.bookId, 0L) + 1L);
        }
        for (Map<String, Object> b : booksList) {
            Long bid = toLong(b.get("id"));
            long iss = issuedMap.getOrDefault(bid, 0L);
            int copies = toInt(b.get("copies"));
            b.put("issuedCount", iss);
            b.put("reservedCount", reservedMap.getOrDefault(bid, 0L));
            b.put("requestedCount", requestedMap.getOrDefault(bid, 0L));
            b.put("available", Math.max(0, copies - iss));
        }

        Map<Long, Integer> q = computeQueue(allLoans);
        List<Loan> visibleLoans = (!isStaff && userId == null) ? List.of()
            : isStaff ? allLoans
            : allLoans.stream().filter(l -> Objects.equals(l.userId, userId)).toList();
        visibleLoans.forEach(l -> enrichLoan(l, r, q.getOrDefault(l.id, 0)));

        Map<String, Object> me = userId == null ? null : fetchUser(userId, authHeader);
        List<Map<String, Object>> usersList = (!isStaff && userId == null) ? List.of()
            : isStaff ? fetchList("userService", "http://user-service/api/users", authHeader)
            : (me == null ? List.of() : List.of(me));
        List<?> wishlistIds = userId == null ? List.of() : fetchListGeneric("bookService", "http://book-service/api/wishlist", authHeader);
        List<?> cartItems = userId == null ? List.of() : fetchListGeneric("bookService", "http://book-service/api/cart", authHeader);

        Map<String, Object> out = new HashMap<>();
        out.put("user", me);
        out.put("books", booksList);
        out.put("categories", categoriesList);
        out.put("loans", visibleLoans);
        out.put("users", usersList);
        out.put("settings", r);
        out.put("wishlist", wishlistIds);
        out.put("cart", cartItems);
        return out;
    }

    public Map<String, Object> buildReports(String authHeader) {
        Map<String, Object> state = buildState(null, true, authHeader);
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> allBooks = (List<Map<String, Object>>) state.get("books");
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> allUsers = (List<Map<String, Object>>) state.get("users");
        @SuppressWarnings("unchecked")
        List<Loan> allLoans = (List<Loan>) state.get("loans");

        long totalCopies = allBooks.stream().mapToLong(b -> toInt(b.get("copies"))).sum();
        long availableCopies = allBooks.stream().mapToLong(b -> toLong(b.get("available"))).sum();
        long issuedCount = allLoans.stream().filter(l -> "issued".equals(l.status)).count();
        long requestedCount = allLoans.stream().filter(l -> "requested".equals(l.status)).count();
        long reservedCount = allLoans.stream().filter(l -> "reserved".equals(l.status)).count();
        long returnedCount = allLoans.stream().filter(l -> "returned".equals(l.status)).count();
        long rejectedCount = allLoans.stream().filter(l -> "rejected".equals(l.status)).count();
        long overdueCount = allLoans.stream().filter(l -> "issued".equals(l.status) && l.daysOverdue > 0).count();
        long finesOutstanding = allLoans.stream().filter(l -> l.fine > 0 && !Boolean.TRUE.equals(l.finePaid)).mapToLong(l -> l.fine).sum();
        long finesCollected = allLoans.stream().filter(l -> l.fine > 0 && Boolean.TRUE.equals(l.finePaid)).mapToLong(l -> l.fine).sum();

        Map<String, List<Map<String, Object>>> byCat = allBooks.stream()
            .collect(Collectors.groupingBy(b -> {
                Object raw = b.get("category");
                String c = raw == null ? "" : String.valueOf(raw).trim();
                return c.isBlank() ? "Uncategorized" : c;
            }));
        List<Map<String, Object>> categoryBreakdown = byCat.entrySet().stream()
            .map(e -> {
                long copies = e.getValue().stream().mapToLong(b -> toInt(b.get("copies"))).sum();
                long avail = e.getValue().stream().mapToLong(b -> toLong(b.get("available"))).sum();
                long iss = e.getValue().stream().mapToLong(b -> toLong(b.get("issuedCount"))).sum();
                Map<String, Object> row = new LinkedHashMap<>();
                row.put("category", e.getKey());
                row.put("titles", e.getValue().size());
                row.put("copies", copies);
                row.put("available", avail);
                row.put("issued", iss);
                row.put("utilization", copies > 0 ? Math.round((iss * 100.0) / copies) : 0);
                return row;
            })
            .sorted((a, b) -> Long.compare(toLong(b.get("copies")), toLong(a.get("copies"))))
            .toList();

        Map<Long, Long> borrowCounts = allLoans.stream()
            .filter(l -> !"rejected".equals(l.status))
            .collect(Collectors.groupingBy(l -> l.bookId, Collectors.counting()));
        List<Map<String, Object>> popularBooks = allBooks.stream()
            .map(b -> {
                Long bid = toLong(b.get("id"));
                Map<String, Object> row = new LinkedHashMap<>();
                row.put("bookId", bid);
                row.put("title", b.get("title"));
                row.put("author", b.get("author"));
                row.put("category", b.get("category"));
                row.put("available", b.get("available"));
                row.put("copies", b.get("copies"));
                row.put("loanCount", borrowCounts.getOrDefault(bid, 0L));
                return row;
            })
            .sorted((a, b) -> Long.compare(toLong(b.get("loanCount")), toLong(a.get("loanCount"))))
            .limit(8)
            .toList();

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalTitles", allBooks.size());
        summary.put("totalCopies", totalCopies);
        summary.put("availableCopies", availableCopies);
        summary.put("issuedCount", issuedCount);
        summary.put("requestedCount", requestedCount);
        summary.put("reservedCount", reservedCount);
        summary.put("returnedCount", returnedCount);
        summary.put("rejectedCount", rejectedCount);
        summary.put("overdueCount", overdueCount);
        summary.put("studentCount", allUsers.stream().filter(u -> "student".equals(u.get("role"))).count());
        summary.put("activeStudentCount", allUsers.stream().filter(u -> "student".equals(u.get("role")) && Boolean.TRUE.equals(u.get("active"))).count());
        summary.put("librarianCount", allUsers.stream().filter(u -> "librarian".equals(u.get("role"))).count());
        summary.put("finesOutstanding", finesOutstanding);
        summary.put("finesCollected", finesCollected);
        summary.put("totalFines", finesOutstanding + finesCollected);
        summary.put("generatedAt", today().toString());

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("summary", summary);
        report.put("categoryBreakdown", categoryBreakdown);
        report.put("popularBooks", popularBooks);
        report.put("overdueLoans", allLoans.stream().filter(l -> "issued".equals(l.status) && l.daysOverdue > 0).toList());
        return report;
    }

    private void enrichLoan(Loan l, Settings r, int queuePos) {
        LocalDate end = l.returned != null ? l.returned : today();
        long overdue = l.due != null && end.isAfter(l.due) ? ChronoUnit.DAYS.between(l.due, end) : 0;
        if ("rejected".equals(l.status) || "requested".equals(l.status) || "reserved".equals(l.status)) overdue = 0;
        l.daysOverdue = overdue;
        l.fine = overdue * r.finePerDay;
        if (l.finePaid == null) l.finePaid = false;
        l.queuePosition = queuePos;
    }

    private Map<Long, Integer> computeQueue(List<Loan> allLoans) {
        Map<Long, List<Loan>> byBook = allLoans.stream()
            .filter(l -> "reserved".equals(l.status))
            .collect(Collectors.groupingBy(l -> l.bookId));
        Map<Long, Integer> result = new HashMap<>();
        for (List<Loan> group : byBook.values()) {
            group.sort(Comparator.comparing((Loan l) -> l.date != null ? l.date : LocalDate.MIN)
                .thenComparing(l -> l.id != null ? l.id : 0L));
            for (int i = 0; i < group.size(); i++) result.put(group.get(i).id, i + 1);
        }
        return result;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> fetchBook(Long id, String auth) {
        return cbFactory.create("bookService").run(
            () -> restClient.get().uri("http://book-service/api/books/{id}", id)
                .headers(h -> { if (auth != null) h.set("Authorization", auth); })
                .retrieve().body(Map.class),
            t -> null
        );
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> fetchUser(Long id, String auth) {
        return cbFactory.create("userService").run(
            () -> restClient.get().uri("http://user-service/api/users/{id}", id)
                .headers(h -> { if (auth != null) h.set("Authorization", auth); })
                .retrieve().body(Map.class),
            t -> null
        );
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> fetchList(String cbName, String url, String auth) {
        return cbFactory.create(cbName).run(
            () -> {
                List<Map<String, Object>> res = restClient.get().uri(url)
                    .headers(h -> { if (auth != null) h.set("Authorization", auth); })
                    .retrieve().body(List.class);
                return res != null ? res : List.of();
            },
            t -> List.of()
        );
    }

    private List<?> fetchListGeneric(String cbName, String url, String auth) {
        return cbFactory.create(cbName).run(
            () -> {
                List<?> res = restClient.get().uri(url)
                    .headers(h -> { if (auth != null) h.set("Authorization", auth); })
                    .retrieve().body(List.class);
                return res != null ? res : List.of();
            },
            t -> List.of()
        );
    }

    private LocalDate today() { return LocalDate.now(zone); }
    private static int toInt(Object v) { return v instanceof Number n ? n.intValue() : 0; }
    private static long toLong(Object v) { return v instanceof Number n ? n.longValue() : 0L; }
}
