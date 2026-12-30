package com.booknest;

import java.time.LocalDate;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

@Component
@ConditionalOnProperty(name = "app.seed-demo", havingValue = "true")
public class DemoData implements CommandLineRunner {
    private final Users users;
    private final Books books;
    private final Categories categories;
    private final Loans loans;
    private final PasswordEncoder passwords;
    private final ObjectMapper json;

    DemoData(Users users, Books books, Categories categories, Loans loans, PasswordEncoder passwords, ObjectMapper json) {
        this.users = users;
        this.books = books;
        this.categories = categories;
        this.loans = loans;
        this.passwords = passwords;
        this.json = json;
    }

    @Override
    public void run(String... args) throws Exception {
        if (users.count() == 0 && books.count() == 0) {
            List<Book> seed;
            try (var in = new ClassPathResource("books.json").getInputStream()) {
                seed = json.readValue(in, new TypeReference<List<Book>>() {});
            }
            seed = books.saveAll(seed);

            User student = user("Asha Student", "student", "BN-2026-041", "Computer Science");
            user("Ravi Librarian", "librarian", "", "Library Administration");
            user("Meena Admin", "admin", "", "Library Administration");

            Loan l = new Loan();
            l.bookId = seed.get(3).id;
            l.userId = student.id;
            l.status = "issued";
            l.date = LocalDate.now().minusDays(19);
            l.due = LocalDate.now().minusDays(5);
            l.finePaid = false;
            loans.save(l);
        }

        // Always keep categories table populated for existing book categories (idempotent).
        for (Book b : books.findAll()) {
            if (b.category != null && !b.category.isBlank()) {
                String name = b.category.trim();
                if (categories.findByNameIgnoreCase(name).isEmpty()) {
                    Category c = new Category();
                    c.name = name;
                    c.description = "Books in the " + name + " collection.";
                    categories.save(c);
                }
            }
        }
    }

    private User user(String name, String role, String studentId, String department) {
        User u = new User();
        u.name = name;
        u.email = role + "@booknest.test";
        u.passwordHash = passwords.encode("demo123");
        u.role = role;
        u.studentId = studentId;
        u.department = department;
        return users.save(u);
    }
}
