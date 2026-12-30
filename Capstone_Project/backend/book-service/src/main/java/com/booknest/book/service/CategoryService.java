package com.booknest.book.service;

import com.booknest.book.dto.BookDtos.CategoryInput;
import com.booknest.book.entity.Book;
import com.booknest.book.entity.Category;
import com.booknest.book.repository.BookRepository;
import com.booknest.book.repository.CategoryRepository;
import java.util.List;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CategoryService {
    private final CategoryRepository categories;
    private final BookRepository books;

    public CategoryService(CategoryRepository categories, BookRepository books) {
        this.categories = categories;
        this.books = books;
    }

    public List<Category> list() {
        return categories.findAllByOrderByNameAsc();
    }

    @Transactional
    public Category create(CategoryInput in) {
        String name = in.name().trim();
        if (categories.findByNameIgnoreCase(name).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Category '" + name + "' already exists.");
        }
        Category c = new Category();
        c.name = name;
        c.description = in.description() == null ? "" : in.description().trim();
        return categories.save(c);
    }

    @Transactional
    public Category update(Long id, CategoryInput in) {
        Category c = categories.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found."));
        String newName = in.name().trim();
        Optional<Category> dup = categories.findByNameIgnoreCase(newName);
        if (dup.isPresent() && !dup.get().id.equals(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Category '" + newName + "' already exists.");
        }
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

    @Transactional
    public void delete(Long id) {
        Category c = categories.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found."));
        long count = books.findAll().stream()
            .filter(b -> c.name.equalsIgnoreCase(b.category))
            .count();
        if (count > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Cannot delete '" + c.name + "' while " + count + " book(s) belong to it.");
        }
        categories.delete(c);
    }
}
