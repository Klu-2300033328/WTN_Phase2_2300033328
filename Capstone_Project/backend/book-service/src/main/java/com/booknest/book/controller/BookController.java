package com.booknest.book.controller;

import com.booknest.book.dto.BookDtos.*;
import com.booknest.book.entity.*;
import com.booknest.book.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@Tag(name = "Books, Categories, Wishlist & Cart", description = "Catalogue management, search, and availability")
public class BookController {
    private static final String STAFF = "hasAnyRole('LIBRARIAN','ADMIN')";
    private final BookService bookService;
    private final CategoryService categoryService;

    public BookController(BookService bookService, CategoryService categoryService) {
        this.bookService = bookService;
        this.categoryService = categoryService;
    }

    @GetMapping("/books")
    @Operation(summary = "Search books by keyword, author, category, or tag")
    public List<Book> search(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String author,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String tag
    ) {
        return bookService.search(q, author, category, tag);
    }

    @GetMapping("/books/{id}")
    @Operation(summary = "Get book details by ID")
    public Book getById(@PathVariable Long id) {
        return bookService.getById(id);
    }

    @GetMapping("/books/{id}/availability")
    @Operation(summary = "Check real-time availability via IssueService (Resilience4j protected)")
    public Map<String, Object> availability(
        @PathVariable Long id,
        @RequestHeader(value = "Authorization", required = false) String authHeader
    ) {
        return bookService.availability(id, authHeader);
    }

    @PostMapping("/books")
    @PreAuthorize(STAFF)
    @Operation(summary = "Add a new book")
    public Book add(@Valid @RequestBody BookInput request) {
        return bookService.add(request);
    }

    @PutMapping("/books/{id}")
    @PreAuthorize(STAFF)
    @Operation(summary = "Update an existing book")
    public Book update(
        @PathVariable Long id,
        @Valid @RequestBody BookInput request,
        @RequestHeader(value = "Authorization", required = false) String authHeader
    ) {
        return bookService.update(id, request, authHeader);
    }

    @DeleteMapping("/books/{id}")
    @PreAuthorize(STAFF)
    @Operation(summary = "Delete a book")
    public void delete(
        @PathVariable Long id,
        @RequestHeader(value = "Authorization", required = false) String authHeader
    ) {
        bookService.delete(id, authHeader);
    }

    @PutMapping("/books/rename")
    @PreAuthorize(STAFF)
    @Operation(summary = "Rename category or author across all books")
    public void rename(@Valid @RequestBody RenameInput request) {
        bookService.rename(request);
    }

    @GetMapping("/categories")
    @Operation(summary = "List all book categories")
    public List<Category> categories() {
        return categoryService.list();
    }

    @PostMapping("/categories")
    @PreAuthorize(STAFF)
    @Operation(summary = "Create a category")
    public Category addCategory(@Valid @RequestBody CategoryInput request) {
        return categoryService.create(request);
    }

    @PutMapping("/categories/{id}")
    @PreAuthorize(STAFF)
    @Operation(summary = "Update a category (syncs book records)")
    public Category editCategory(@PathVariable Long id, @Valid @RequestBody CategoryInput request) {
        return categoryService.update(id, request);
    }

    @DeleteMapping("/categories/{id}")
    @PreAuthorize(STAFF)
    @Operation(summary = "Delete an empty category")
    public void deleteCategory(@PathVariable Long id) {
        categoryService.delete(id);
    }

    @GetMapping("/wishlist")
    public List<Long> wishlist(Authentication auth) {
        return bookService.getWishlist(Long.valueOf(auth.getName()));
    }

    @PutMapping("/wishlist/{bookId}")
    public void saveWishlist(@PathVariable Long bookId, Authentication auth) {
        bookService.saveWishlist(Long.valueOf(auth.getName()), bookId);
    }

    @DeleteMapping("/wishlist/{bookId}")
    public void removeWishlist(@PathVariable Long bookId, Authentication auth) {
        bookService.removeWishlist(Long.valueOf(auth.getName()), bookId);
    }

    @GetMapping("/cart")
    public List<CartItem> cart(Authentication auth) {
        return bookService.getCart(Long.valueOf(auth.getName()));
    }

    @PutMapping("/cart/{bookId}")
    public void updateCart(
        @PathVariable Long bookId,
        @RequestParam int qty,
        @RequestParam(defaultValue = "false") boolean add,
        Authentication auth
    ) {
        bookService.updateCart(Long.valueOf(auth.getName()), bookId, qty, add);
    }

    @DeleteMapping("/cart")
    public void clearCart(Authentication auth) {
        bookService.clearCart(Long.valueOf(auth.getName()));
    }
}
