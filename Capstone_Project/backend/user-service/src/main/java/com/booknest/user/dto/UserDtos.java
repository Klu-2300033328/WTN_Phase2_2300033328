package com.booknest.user.dto;

import jakarta.validation.constraints.*;

public final class UserDtos {
    private UserDtos() {}

    public record NewUserRequest(
        @NotBlank @Size(min = 2, max = 100) String name,
        @NotBlank @Email(message = "must be a valid email address") String email,
        @NotBlank @Size(min = 6, max = 72) String password,
        @Size(max = 50) String studentId,
        @Size(max = 100) String department,
        String role
    ) {}

    public record ProfileUpdateRequest(
        @NotBlank @Size(min = 2, max = 100) String name,
        @Size(max = 100) String department
    ) {}

    public record ActiveRequest(@NotNull Boolean active) {}
}
