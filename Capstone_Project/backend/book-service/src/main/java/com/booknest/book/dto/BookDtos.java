package com.booknest.book.dto;

import jakarta.validation.constraints.*;

public final class BookDtos {
    private BookDtos() {}

    public record BookInput(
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

    public record CategoryInput(
        @NotBlank @Size(min = 2, max = 80) String name,
        @Size(max = 300) String description
    ) {}

    public record RenameInput(
        @NotNull @Pattern(regexp = "category|author") String field,
        @NotBlank @Size(max = 150) String from,
        @NotBlank @Size(max = 150) String to
    ) {}
}
