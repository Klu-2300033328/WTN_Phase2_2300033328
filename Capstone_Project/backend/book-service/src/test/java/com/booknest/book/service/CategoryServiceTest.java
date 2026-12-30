package com.booknest.book.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.booknest.book.dto.BookDtos.CategoryInput;
import com.booknest.book.entity.Book;
import com.booknest.book.entity.Category;
import com.booknest.book.repository.BookRepository;
import com.booknest.book.repository.CategoryRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {
    @Mock CategoryRepository categories;
    @Mock BookRepository books;

    CategoryService service;

    @BeforeEach
    void setUp() {
        service = new CategoryService(categories, books);
    }

    @Test
    void preventsDuplicateCategoryCreation() {
        when(categories.findByNameIgnoreCase("Fiction")).thenReturn(Optional.of(new Category()));
        assertThrows(ResponseStatusException.class,
            () -> service.create(new CategoryInput("Fiction", "Stories")));
    }

    @Test
    void preventsDeletingCategoryWithAssignedBooks() {
        Category c = new Category();
        c.id = 1L;
        c.name = "Science";
        Book b = new Book();
        b.category = "Science";
        when(categories.findById(1L)).thenReturn(Optional.of(c));
        when(books.findAll()).thenReturn(List.of(b));

        assertThrows(ResponseStatusException.class, () -> service.delete(1L));
        verify(categories, never()).delete(any());
    }

    @Test
    void renamingCategoryUpdatesBooks() {
        Category c = new Category();
        c.id = 1L;
        c.name = "Tech";
        Book b = new Book();
        b.category = "Tech";
        when(categories.findById(1L)).thenReturn(Optional.of(c));
        when(categories.findByNameIgnoreCase("Programming")).thenReturn(Optional.empty());
        when(categories.save(any(Category.class))).thenAnswer(inv -> inv.getArgument(0));
        when(books.findAll()).thenReturn(List.of(b));

        Category updated = service.update(1L, new CategoryInput("Programming", "Software books"));
        assertEquals("Programming", updated.name);
        assertEquals("Programming", b.category);
        verify(books).save(b);
    }
}
