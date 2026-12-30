package com.booknest.book.service;

import com.booknest.book.dto.BookDtos.BookInput;
import com.booknest.book.dto.BookDtos.RenameInput;
import com.booknest.book.entity.*;
import com.booknest.book.repository.*;
import java.util.*;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
public class BookService {
    private final BookRepository books;
    private final CategoryRepository categories;
    private final WishlistRepository wishlist;
    private final CartRepository carts;
    private final RestClient restClient;
    private final CircuitBreakerFactory<?, ?> circuitBreakers;

    public BookService(BookRepository books, CategoryRepository categories, WishlistRepository wishlist,
                       CartRepository carts, RestClient.Builder restClientBuilder,
                       CircuitBreakerFactory<?, ?> circuitBreakers) {
        this.books = books;
        this.categories = categories;
        this.wishlist = wishlist;
        this.carts = carts;
        this.restClient = restClientBuilder.build();
        this.circuitBreakers = circuitBreakers;
    }

    public List<Book> search(String q, String author, String category, String tag) {
        String qNorm = q == null ? "" : q.trim().toLowerCase();
        String aNorm = author == null ? "" : author.trim().toLowerCase();
        return books.findAll().stream()
            .filter(b -> {
                if (!qNorm.isEmpty()) {
                    String hay = ((b.title == null ? "" : b.title) + " " +
                        (b.subtitle == null ? "" : b.subtitle) + " " +
                        (b.author == null ? "" : b.author) + " " +
                        (b.isbn == null ? "" : b.isbn) + " " +
                        (b.category == null ? "" : b.category)).toLowerCase();
                    if (!hay.contains(qNorm)) return false;
                }
                if (!aNorm.isEmpty() && (b.author == null || !b.author.toLowerCase().contains(aNorm))) return false;
                if (category != null && !category.isBlank() && !category.equalsIgnoreCase(b.category)) return false;
                if (tag != null && !tag.isBlank() && (b.tags == null || !b.tags.contains(tag))) return false;
                return true;
            })
            .peek(b -> b.available = b.copies)
            .toList();
    }

    public Book getById(Long id) {
        Book b = books.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Book not found."));
        b.available = b.copies;
        return b;
    }

    /** Calls issue-service via Resilience4j circuit breaker to compute real-time shelf availability. */
    @SuppressWarnings("unchecked")
    public Map<String, Object> availability(Long bookId, String authHeader) {
        Book b = getById(bookId);
        Map<String, Object> counts = circuitBreakers.create("issueService").run(
            () -> restClient.get()
                .uri("http://issue-service/api/loans/book/{id}/counts", bookId)
                .headers(h -> { if (authHeader != null) h.set("Authorization", authHeader); })
                .retrieve()
                .body(Map.class),
            throwable -> Map.of("issued", 0, "reserved", 0, "requested", 0, "fallback", true)
        );
        long issued = toLong(counts.get("issued"));
        long reserved = toLong(counts.get("reserved"));
        long requested = toLong(counts.get("requested"));
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("bookId", b.id);
        res.put("title", b.title);
        res.put("totalCopies", b.copies);
        res.put("issuedCount", issued);
        res.put("reservedCount", reserved);
        res.put("requestedCount", requested);
        res.put("available", Math.max(0, b.copies - issued));
        res.put("degraded", Boolean.TRUE.equals(counts.get("fallback")));
        return res;
    }

    @Transactional
    public Book add(BookInput in) {
        validatePrices(in);
        Book b = new Book();
        b.price = 399;
        return fill(b, in);
    }

    @Transactional
    public Book update(Long id, BookInput in, String authHeader) {
        validatePrices(in);
        Book b = getById(id);
        Map<String, Object> avail = availability(id, authHeader);
        if (Boolean.TRUE.equals(avail.get("degraded"))) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                "Unable to verify issued copy counts right now. Please try again.");
        }
        long issued = toLong(avail.get("issuedCount"));
        if (in.copies() < issued) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Copies cannot be fewer than the " + issued + " currently issued copy/copies.");
        }
        return fill(b, in);
    }

    @Transactional
    public void delete(Long id, String authHeader) {
        Book b = getById(id);
        Map<String, Object> avail = availability(id, authHeader);
        if (Boolean.TRUE.equals(avail.get("degraded"))) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                "Unable to verify issued copy counts right now. Please try again.");
        }
        if (toLong(avail.get("issuedCount")) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Return all issued copies before deleting this book.");
        }
        wishlist.deleteAll(wishlist.findByBookId(id));
        carts.deleteAll(carts.findByBookId(id));
        books.delete(b);
    }

    @Transactional
    public void rename(RenameInput in) {
        String from = in.from().trim();
        String to = in.to().trim();
        for (Book b : books.findAll()) {
            if ("category".equals(in.field()) && from.equalsIgnoreCase(b.category)) b.category = to;
            if ("author".equals(in.field()) && from.equalsIgnoreCase(b.author)) b.author = to;
        }
        if ("category".equals(in.field())) {
            Optional<Category> source = categories.findByNameIgnoreCase(from);
            Optional<Category> target = categories.findByNameIgnoreCase(to);
            if (source.isPresent() && target.isPresent() && !source.get().id.equals(target.get().id)) {
                categories.delete(source.get());
            } else if (source.isPresent()) {
                source.get().name = to;
                categories.save(source.get());
            } else if (target.isEmpty()) {
                ensureCategory(to);
            }
        }
    }

    public List<Long> getWishlist(Long userId) {
        return wishlist.findByUserId(userId).stream().map(w -> w.bookId).toList();
    }

    @Transactional
    public void saveWishlist(Long userId, Long bookId) {
        getById(bookId);
        if (wishlist.findByUserIdAndBookId(userId, bookId).isPresent()) return;
        WishlistItem w = new WishlistItem();
        w.userId = userId;
        w.bookId = bookId;
        wishlist.save(w);
    }

    @Transactional
    public void removeWishlist(Long userId, Long bookId) {
        wishlist.findByUserIdAndBookId(userId, bookId).ifPresent(wishlist::delete);
    }

    public List<CartItem> getCart(Long userId) {
        return carts.findByUserId(userId);
    }

    @Transactional
    public void updateCart(Long userId, Long bookId, int qty, boolean add) {
        getById(bookId);
        CartItem item = carts.findByUserIdAndBookId(userId, bookId).orElseGet(CartItem::new);
        int total = add ? item.qty + qty : qty;
        if (total > 99) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quantity limit is 99.");
        if (total <= 0) {
            if (item.id != null) carts.delete(item);
            return;
        }
        item.userId = userId;
        item.bookId = bookId;
        item.qty = total;
        carts.save(item);
    }

    @Transactional
    public void clearCart(Long userId) {
        carts.deleteAll(carts.findByUserId(userId));
    }

    private void validatePrices(BookInput in) {
        if (in.mrp() != null && in.price() != null && in.mrp() < in.price()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "MRP cannot be lower than the selling price.");
        }
    }

    private void ensureCategory(String name) {
        if (name == null || name.isBlank()) return;
        String t = name.trim();
        if (categories.findByNameIgnoreCase(t).isEmpty()) {
            Category c = new Category();
            c.name = t;
            c.description = "Books in the " + t + " collection.";
            categories.save(c);
        }
    }

    private Book fill(Book b, BookInput in) {
        String categoryName = in.category().trim();
        ensureCategory(categoryName);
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

    private static long toLong(Object val) {
        return val instanceof Number n ? n.longValue() : 0L;
    }
}
