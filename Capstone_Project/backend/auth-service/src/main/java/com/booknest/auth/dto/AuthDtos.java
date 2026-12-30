package com.booknest.auth.dto;

import jakarta.validation.constraints.*;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(
        @NotBlank @Email(message = "must be a valid email address") String email,
        @NotBlank String password,
        Boolean remember
    ) {}

    public record RegisterRequest(
        @NotBlank @Size(min = 2, max = 100) String name,
        @NotBlank @Email(message = "must be a valid email address") String email,
        @NotBlank @Size(min = 6, max = 72) String password,
        @Size(max = 50) String studentId,
        @Size(max = 100) String department
    ) {}
}
