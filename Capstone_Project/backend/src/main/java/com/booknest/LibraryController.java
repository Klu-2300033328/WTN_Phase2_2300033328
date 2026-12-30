package com.booknest;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
@Transactional(isolation = Isolation.READ_COMMITTED)
public class LibraryController {
    private static final String STAFF = "hasAnyRole('LIBRARIAN','ADMIN')";

    record BookInput(
        @NotBlank @Size(max = 200) String title,
        @NotBlank @Size(max = 150) String author,
        @NotBlank @Size(max = 80) String category,
        @NotBlank @Size(max = 32) String isbn,
        @NotNull @Min(0) @Max(10000) Integer copies,
        @NotBlank @Size(min = 5, max = 4000) String description,
        @Min(0) @Max(100000) Integer price,
        @Min(0) @Max(100000) Integer mrp,
        @Min(1000) @Max(2100) Integer year,
        @Size(max = 60) String language,
        @Size(max = 250) String subtitle,
        @Size(max = 120) String seller
    ) {}

    record CategoryInput(
        @NotBlank @Size(min = 2, max = 80) String name,
        @Size(max = 300) String description
    ) {}

    record Rename(@NotNull @Pattern(regexp = "category|author") String field,
                  @NotBlank @Size(max = 150) String from,
                  @NotBlank @Size(max = 150) String to) {}

    record Borrow(@NotNull Long bookId) {}
    record IssueInput(@NotNull Long bookId, @NotNull Long userId, LocalDate due) {}
    record Status(@NotBlank String status, LocalDate due) {}
    record DueInput(@NotNull LocalDate due) {}
    record Rules(@NotNull @Min(1) @Max(180) Integer loanDays, @NotNull @Min(0) @Max(1000) Integer finePerDay) {}

    private final Books books;
    private final Categories categories;
    private final Loans loans;
    private final Users users;
    private final SettingsRepo settings;
    private final Wishlist wishlist;
    private final Carts carts;
    private final ZoneId zone;

    LibraryController(Books books, Categories categories, Loans loans, Users users, SettingsRepo settings,
                      Wishlist wishlist, Carts carts, @Value("${app.zone}") String zone) {
        this.books = books;
        this.categories = categories;
        this.loans = loans;
        this.users = users;
        this.settings = settings;
        this.wishlist = wishlist;
        this.carts = carts;
        this.zone = ZoneId.of(zone);
    }

    /** Everything the signed-in person is allowed to see. */
    @GetMapping("/state")
    Map<String, Object> state(Authentication auth) {
        User me = auth == null ? null : users.findById(Long.valueOf(auth.getName())).orElse(null);
        boolean student = me != null && me.role.equals("student");
        Settings rules = rules();
        List<Book> allBooks = books.findAll();
        List<Loan> allLoans = loans.findAll();

        enrichBooks(allBooks, allLoans);

        // Compute queue positions for all reservations globally (FIFO by date, then id)
        Map<Long, Integer> queueMap = computeQueuePositions(allLoans);

        List<Loan> visibleLoans = me == null ? List.of() : student
            ? allLoans.stream().filter(l -> Objects.equals(l.userId, me.id)).toList()
            : allLoans;

        visibleLoans.forEach(l -> enrichLoan(l, rules, queueMap.getOrDefault(l.id, 0)));

        // Sync category list from categories table
        List<Category> allCategories = categories.findAllByOrderByNameAsc();

        Map<String, Object> out = new HashMap<>();
        out.put("user", me);
        out.put("books", allBooks);
        out.put("categories", allCategories);
        out.put("loans", visibleLoans);
        out.put("users", me == null ? List.of() : student ? List.of(me) : users.findAll());
        out.put("settings", rules);
        out.put("wishlist", me == null ? List.of() : wishlist.findByUserId(me.id).stream().map(w -> w.bookId).toList());
        out.put("cart", me == null ? List.of() : carts.findByUserId(me.id));
        return out;
    }

    // ==================== CATEGORIES ====================

    @GetMapping("/categories")
    List<Category> listCategories() {
        return categories.findAllByOrderByNameAsc();
    }

    @PostMapping("/categories")
    @PreAuthorize(STAFF)
    Category addCategory(@Valid @RequestBody CategoryInput in) {
        String name = in.name().trim();
        if (categories.findByNameIgnoreCase(name).isPresent())
            throw conflict("Category '" + name + "' already exists.");
        Category c = new Category();
        c.name = name;
        c.description = in.description() == null ? "" : in.description().trim();
        return categories.save(c);
    }

    @PutMapping("/categories/{id}")
    @PreAuthorize(STAFF)
    Category editCategory(@PathVariable Long id, @Valid @RequestBody CategoryInput in) {
        Category c = categories.findById(id).orElseThrow(() -> notFound("Category not found."));
        String newName = in.name().trim();
        Optional<Category> existing = categories.findByNameIgnoreCase(newName);
        if (existing.isPresent() && !existing.get().id.equals(id))
            throw conflict("Category '" + newName + "' already exists.");

        String oldName = c.name;
        c.name = newName;
        c.description = in.description() == null ? "" : in.description().trim();
        Category saved = categories.save(c);

        if (!oldName.equals(newName)) {
            for (Book b : books.findAll()) {
                if (oldName.equalsIgnoreCase(b.category)) {
                    b.category = newName;
                    books.save(b);
                }
            }
        }
        return saved;
    }

    @DeleteMapping("/categories/{id}")
    @PreAuthorize(STAFF)
    void deleteCategory(@PathVariable Long id) {
        Category c = categories.findById(id).orElseThrow(() -> notFound("Category not found."));
        long bookCount = books.findAll().stream()
            .filter(b -> c.name.equalsIgnoreCase(b.category))
            .count();
        if (bookCount > 0)
            throw bad("Cannot delete '" + c.name + "' while " + bookCount + " book(s) belong to it. Reassign or remove them first.");
        categories.delete(c);
    }

    // ==================== BOOKS ====================

    @PostMapping("/books")
    @PreAuthorize(STAFF)
    Book addBook(@Valid @RequestBody BookInput in) {
        if (in.mrp() != null && in.price() != null && in.mrp() < in.price())
            throw bad("MRP cannot be lower than the selling price.");
        Book b = new Book();
        b.price = 399;
        return fill(b, in);
    }

    @PutMapping("/books/{id}")
    @PreAuthorize(STAFF)
    Book editBook(@PathVariable Long id, @Valid @RequestBody BookInput in) {
        if (in.mrp() != null && in.price() != null && in.mrp() < in.price())
            throw bad("MRP cannot be lower than the selling price.");
        Book b = lockBook(id);
        long issued = loans.countByBookIdAndStatus(id, "issued");
        if (in.copies() < issued)
            throw bad("Copies cannot be fewer than the " + issued + " currently issued copy/copies.");
        return fill(b, in);
    }

    @DeleteMapping("/books/{id}")
    @PreAuthorize(STAFF)
    void deleteBook(@PathVariable Long id) {
        Book b = lockBook(id);
        if (loans.countByBookIdAndStatus(id, "issued") > 0)
            throw bad("Return all issued copies before deleting this book.");
        loans.findByBookId(id).stream()
            .filter(l -> l.status.equals("requested") || l.status.equals("reserved"))
            .forEach(l -> l.status = "rejected");
        wishlist.deleteAll(wishlist.findByBookId(id));
        carts.deleteAll(carts.findByBookId(id));
        books.delete(b);
    }

    @PutMapping("/books/rename")
    @PreAuthorize(STAFF)
    void rename(@Valid @RequestBody Rename in) {
        String from = in.from().trim();
        String to = in.to().trim();
        for (Book b : books.findAll()) {
            if (in.field().equals("category") && from.equalsIgnoreCase(b.category)) b.category = to;
            if (in.field().equals("author") && from.equalsIgnoreCase(b.author)) b.author = to;
        }
        if (in.field().equals("category")) {
            Optional<Category> target = categories.findByNameIgnoreCase(to);
            Optional<Category> source = categories.findByNameIgnoreCase(from);
            if (source.isPresent() && target.isPresent() && !source.get().id.equals(target.get().id)) {
                categories.delete(source.get());
            } else if (source.isPresent()) {
                source.get().name = to;
                categories.save(source.get());
            } else if (target.isEmpty()) {
                ensureCategoryExists(to);
            }
        }
    }

    // ==================== LOANS / ISSUE / RETURN / RESERVATIONS ====================

    @PostMapping("/loans")
    @PreAuthorize("hasRole('STUDENT')")
    Loan borrow(@Valid @RequestBody Borrow in, Authentication auth) {
        Long uid = id(auth);
        Book b = lockBook(in.bookId());
        if (loans.existsByBookIdAndUserIdAndStatusIn(b.id, uid, List.of("requested", "reserved", "issued")))
            throw bad("You already have this book borrowed, requested, or reserved.");
        Loan l = new Loan();
        l.bookId = b.id;
        l.userId = uid;
        l.status = b.copies > loans.countByBookIdAndStatus(b.id, "issued") ? "requested" : "reserved";
        l.date = today();
        l.finePaid = false;
        Loan saved = loans.save(l);
        enrichLoan(saved, rules(), computeQueuePositions(loans.findAll()).getOrDefault(saved.id, 0));
        return saved;
    }

    /** Direct desk issue by a librarian or admin. */
    @PostMapping("/loans/issue")
    @PreAuthorize(STAFF)
    Loan issueDirect(@Valid @RequestBody IssueInput in) {
        Book b = lockBook(in.bookId());
        User student = users.findById(in.userId()).orElseThrow(() -> notFound("Student account not found."));
        if (!student.active) throw bad("Cannot issue a book to an inactive account.");
        if (!"student".equals(student.role)) throw bad("Books can only be issued to student accounts.");
        if (loans.existsByBookIdAndUserIdAndStatusIn(b.id, student.id, List.of("issued")))
            throw bad(student.name + " already has a copy of '" + b.title + "' issued.");

        long issued = loans.countByBookIdAndStatus(b.id, "issued");
        if (b.copies <= issued)
            throw bad("No copies of '" + b.title + "' are currently available.");

        LocalDate dueDate = in.due() != null ? in.due() : today().plusDays(rules().loanDays);
        if (dueDate.isBefore(today()))
            throw bad("Due date cannot be in the past.");

        // If the student already had a pending request/reservation for this book, promote it to issued.
        Loan existing = loans.findByBookId(b.id).stream()
            .filter(l -> Objects.equals(l.userId, student.id) && (l.status.equals("requested") || l.status.equals("reserved")))
            .findFirst()
            .orElse(null);

        Loan l = existing != null ? existing : new Loan();
        l.bookId = b.id;
        l.userId = student.id;
        l.status = "issued";
        l.date = today();
        l.due = dueDate;
        l.returned = null;
        l.finePaid = false;
        l.finePaidDate = null;
        Loan saved = loans.save(l);
        enrichLoan(saved, rules(), 0);
        return saved;
    }

    @PutMapping("/loans/{loanId}")
    @PreAuthorize(STAFF)
    Loan move(@PathVariable Long loanId, @Valid @RequestBody Status in) {
        Loan l = loans.findById(loanId).orElseThrow(() -> notFound("Loan record not found."));
        boolean pending = l.status.equals("requested") || l.status.equals("reserved");
        switch (in.status()) {
            case "issued" -> {
                if (!pending) throw bad("Only a pending request or reservation can be approved.");
                Book b = lockBook(l.bookId);
                if (b.copies <= loans.countByBookIdAndStatus(b.id, "issued"))
                    throw bad("No copy is available yet.");
                LocalDate dueDate = in.due() != null ? in.due() : today().plusDays(rules().loanDays);
                if (dueDate.isBefore(today()))
                    throw bad("Due date cannot be in the past.");
                l.due = dueDate;
                l.finePaid = false;
            }
            case "rejected" -> {
                if (!pending) throw bad("Only a pending request or reservation can be rejected.");
            }
            case "returned" -> {
                if (!l.status.equals("issued")) throw bad("Only an issued book can be marked returned.");
                l.returned = today();
            }
            default -> throw bad("Unknown loan status '" + in.status() + "'.");
        }
        l.status = in.status();
        enrichLoan(l, rules(), 0);
        return l;
    }

    @PutMapping("/loans/{loanId}/due")
    @PreAuthorize(STAFF)
    Loan updateDueDate(@PathVariable Long loanId, @Valid @RequestBody DueInput in) {
        Loan l = loans.findById(loanId).orElseThrow(() -> notFound("Loan record not found."));
        if (!"issued".equals(l.status))
            throw bad("Due date can only be changed for currently issued books.");
        if (in.due().isBefore(today()))
            throw bad("New due date cannot be in the past.");
        l.due = in.due();
        enrichLoan(l, rules(), 0);
        return l;
    }

    @PutMapping("/loans/{loanId}/pay-fine")
    @PreAuthorize(STAFF)
    Loan payFine(@PathVariable Long loanId) {
        Loan l = loans.findById(loanId).orElseThrow(() -> notFound("Loan record not found."));
        Settings rules = rules();
        enrichLoan(l, rules, 0);
        if (l.fine <= 0)
            throw bad("This loan has no fine to mark as paid.");
        if (Boolean.TRUE.equals(l.finePaid))
            throw bad("This fine is already marked as paid.");
        l.finePaid = true;
        l.finePaidDate = today();
        return loans.save(l);
    }

    @DeleteMapping("/loans/{loanId}")
    void cancelLoan(@PathVariable Long loanId, Authentication auth) {
        Loan l = loans.findById(loanId).orElseThrow(() -> notFound("Loan record not found."));
        User me = users.findById(id(auth)).orElseThrow(() -> notFound("User not found."));
        boolean isStaff = me.role.equals("librarian") || me.role.equals("admin");
        if (!isStaff && !Objects.equals(l.userId, me.id))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only cancel your own requests or reservations.");
        if (!l.status.equals("requested") && !l.status.equals("reserved"))
            throw bad("Only pending requests or reservations can be cancelled.");
        loans.delete(l);
    }

    // ==================== REPORTS ====================

    @GetMapping("/reports")
    @PreAuthorize(STAFF)
    Map<String, Object> reports() {
        Settings rules = rules();
        List<Book> allBooks = books.findAll();
        List<Loan> allLoans = loans.findAll();
        List<User> allUsers = users.findAll();
        enrichBooks(allBooks, allLoans);
        Map<Long, Integer> queueMap = computeQueuePositions(allLoans);
        allLoans.forEach(l -> enrichLoan(l, rules, queueMap.getOrDefault(l.id, 0)));

        long totalCopies = allBooks.stream().mapToLong(b -> b.copies).sum();
        long availableCopies = allBooks.stream().mapToLong(b -> Math.max(0, b.available)).sum();
        long issuedCount = allLoans.stream().filter(l -> "issued".equals(l.status)).count();
        long requestedCount = allLoans.stream().filter(l -> "requested".equals(l.status)).count();
        long reservedCount = allLoans.stream().filter(l -> "reserved".equals(l.status)).count();
        long returnedCount = allLoans.stream().filter(l -> "returned".equals(l.status)).count();
        long rejectedCount = allLoans.stream().filter(l -> "rejected".equals(l.status)).count();
        long overdueCount = allLoans.stream().filter(l -> "issued".equals(l.status) && l.daysOverdue > 0).count();
        long finesOutstanding = allLoans.stream().filter(l -> l.fine > 0 && !Boolean.TRUE.equals(l.finePaid)).mapToLong(l -> l.fine).sum();
        long finesCollected = allLoans.stream().filter(l -> l.fine > 0 && Boolean.TRUE.equals(l.finePaid)).mapToLong(l -> l.fine).sum();

        Map<String, List<Book>> byCat = allBooks.stream()
            .collect(Collectors.groupingBy(b -> b.category == null || b.category.isBlank() ? "Uncategorized" : b.category));
        List<Map<String, Object>> categoryBreakdown = byCat.entrySet().stream()
            .map(e -> {
                long copies = e.getValue().stream().mapToLong(b -> b.copies).sum();
                long avail = e.getValue().stream().mapToLong(b -> Math.max(0, b.available)).sum();
                long iss = e.getValue().stream().mapToLong(b -> b.issuedCount).sum();
                Map<String, Object> row = new LinkedHashMap<>();
                row.put("category", e.getKey());
                row.put("titles", e.getValue().size());
                row.put("copies", copies);
                row.put("available", avail);
                row.put("issued", iss);
                row.put("utilization", copies > 0 ? Math.round((iss * 100.0) / copies) : 0);
                return row;
            })
            .sorted((a, b) -> Long.compare((Long) b.get("copies"), (Long) a.get("copies")))
            .toList();

        Map<Long, Long> borrowCounts = allLoans.stream()
            .filter(l -> !"rejected".equals(l.status))
            .collect(Collectors.groupingBy(l -> l.bookId, Collectors.counting()));
        List<Map<String, Object>> popularBooks = allBooks.stream()
            .map(b -> {
                Map<String, Object> row = new LinkedHashMap<>();
                row.put("bookId", b.id);
                row.put("title", b.title);
                row.put("author", b.author);
                row.put("category", b.category);
                row.put("available", b.available);
                row.put("copies", b.copies);
                row.put("loanCount", borrowCounts.getOrDefault(b.id, 0L));
                return row;
            })
            .sorted((a, b) -> Long.compare((Long) b.get("loanCount"), (Long) a.get("loanCount")))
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
        summary.put("studentCount", allUsers.stream().filter(u -> "student".equals(u.role)).count());
        summary.put("activeStudentCount", allUsers.stream().filter(u -> "student".equals(u.role) && u.active).count());
        summary.put("librarianCount", allUsers.stream().filter(u -> "librarian".equals(u.role)).count());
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

    // ==================== SETTINGS / WISHLIST / CART ====================

    @PutMapping("/settings")
    @PreAuthorize("hasRole('ADMIN')")
    Settings saveSettings(@Valid @RequestBody Rules in) {
        Settings s = rules();
        s.loanDays = in.loanDays();
        s.finePerDay = in.finePerDay();
        return settings.save(s);
    }

    @PutMapping("/wishlist/{bookId}")
    void save(@PathVariable Long bookId, Authentication auth) {
        requireBook(bookId);
        if (wishlist.findByUserIdAndBookId(id(auth), bookId).isPresent()) return;
        WishlistItem w = new WishlistItem();
        w.userId = id(auth);
        w.bookId = bookId;
        wishlist.save(w);
    }

    @DeleteMapping("/wishlist/{bookId}")
    void unsave(@PathVariable Long bookId, Authentication auth) {
        wishlist.findByUserIdAndBookId(id(auth), bookId).ifPresent(wishlist::delete);
    }

    /** add=true increases the quantity, add=false replaces it. Zero removes the item. */
    @PutMapping("/cart/{bookId}")
    void cart(@PathVariable Long bookId, @RequestParam int qty, @RequestParam(defaultValue = "false") boolean add,
              Authentication auth) {
        requireBook(bookId);
        CartItem item = carts.findByUserIdAndBookId(id(auth), bookId).orElseGet(CartItem::new);
        int total = add ? item.qty + qty : qty;
        if (total > 99) throw bad("Quantity limit is 99.");
        if (total <= 0) {
            if (item.id != null) carts.delete(item);
            return;
        }
        item.userId = id(auth);
        item.bookId = bookId;
        item.qty = total;
        carts.save(item);
    }

    @DeleteMapping("/cart")
    void clearCart(Authentication auth) { carts.deleteAll(carts.findByUserId(id(auth))); }

    // ==================== HELPERS ====================

    private void enrichBooks(List<Book> allBooks, List<Loan> allLoans) {
        Map<Long, Long> issuedMap = new HashMap<>();
        Map<Long, Long> reservedMap = new HashMap<>();
        Map<Long, Long> requestedMap = new HashMap<>();
        for (Loan l : allLoans) {
            if (l.bookId == null) continue;
            if ("issued".equals(l.status)) issuedMap.put(l.bookId, issuedMap.getOrDefault(l.bookId, 0L) + 1L);
            else if ("reserved".equals(l.status)) reservedMap.put(l.bookId, reservedMap.getOrDefault(l.bookId, 0L) + 1L);
            else if ("requested".equals(l.status)) requestedMap.put(l.bookId, requestedMap.getOrDefault(l.bookId, 0L) + 1L);
        }
        for (Book b : allBooks) {
            b.issuedCount = issuedMap.getOrDefault(b.id, 0L);
            b.reservedCount = reservedMap.getOrDefault(b.id, 0L);
            b.requestedCount = requestedMap.getOrDefault(b.id, 0L);
            b.available = Math.max(0, b.copies - b.issuedCount);
        }
    }

    private Map<Long, Integer> computeQueuePositions(List<Loan> allLoans) {
        Map<Long, List<Loan>> reservedByBook = allLoans.stream()
            .filter(l -> "reserved".equals(l.status))
            .collect(Collectors.groupingBy(l -> l.bookId));
        Map<Long, Integer> result = new HashMap<>();
        for (List<Loan> group : reservedByBook.values()) {
            group.sort(Comparator.comparing((Loan l) -> l.date != null ? l.date : LocalDate.MIN)
                .thenComparing(l -> l.id != null ? l.id : 0L));
            for (int i = 0; i < group.size(); i++) {
                result.put(group.get(i).id, i + 1);
            }
        }
        return result;
    }

    private void enrichLoan(Loan l, Settings rules, int queuePos) {
        LocalDate end = l.returned != null ? l.returned : today();
        long overdue = l.due != null && end.isAfter(l.due) ? ChronoUnit.DAYS.between(l.due, end) : 0;
        if ("rejected".equals(l.status) || "requested".equals(l.status) || "reserved".equals(l.status)) {
            overdue = 0;
        }
        l.daysOverdue = overdue;
        l.fine = overdue * rules.finePerDay;
        if (l.finePaid == null) l.finePaid = false;
        l.queuePosition = queuePos;
    }

    private void ensureCategoryExists(String name) {
        if (name == null || name.isBlank()) return;
        String trimmed = name.trim();
        if (categories.findByNameIgnoreCase(trimmed).isEmpty()) {
            Category c = new Category();
            c.name = trimmed;
            c.description = "Books in the " + trimmed + " collection.";
            categories.save(c);
        }
    }

    private Book fill(Book b, BookInput in) {
        String categoryName = in.category().trim();
        ensureCategoryExists(categoryName);
        b.title = in.title().trim();
        b.author = in.author().trim();
        b.category = categoryName;
        b.isbn = in.isbn().trim();
        b.copies = in.copies();
        b.description = in.description().trim();
        if (in.price() != null) b.price = in.price();
        if (in.mrp() != null) b.mrp = in.mrp();
        if (in.year() != null) b.year = in.year();
        if (in.language() != null && !in.language().isBlank()) b.language = in.language().trim();
        if (in.subtitle() != null) b.subtitle = in.subtitle().trim();
        if (in.seller() != null && !in.seller().isBlank()) b.seller = in.seller().trim();
        if (b.language == null || b.language.isBlank()) b.language = "English";
        if (b.seller == null || b.seller.isBlank()) b.seller = "BookNest Official";
        if (b.rating == null) b.rating = 4.5;
        return books.save(b);
    }

    private Settings rules() { return settings.findById(1L).orElseGet(() -> settings.save(new Settings())); }
    private LocalDate today() { return LocalDate.now(zone); }
    private static Long id(Authentication auth) { return Long.valueOf(auth.getName()); }
    private Book lockBook(Long id) { return books.lock(id).orElseThrow(() -> notFound("Book not found.")); }
    private void requireBook(Long id) { if (!books.existsById(id)) throw notFound("Book not found."); }
    private static ResponseStatusException bad(String m) { return new ResponseStatusException(HttpStatus.BAD_REQUEST, m); }
    private static ResponseStatusException notFound(String m) { return new ResponseStatusException(HttpStatus.NOT_FOUND, m); }
    private static ResponseStatusException conflict(String m) { return new ResponseStatusException(HttpStatus.CONFLICT, m); }
}
