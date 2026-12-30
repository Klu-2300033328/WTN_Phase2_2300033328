package com.booknest.user.controller;

import com.booknest.user.dto.UserDtos.*;
import com.booknest.user.entity.User;
import com.booknest.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@Tag(name = "Users & Profiles", description = "Student/librarian profile updates and user management")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/users/me")
    @Operation(summary = "Get current authenticated user profile")
    public User me(Authentication auth) {
        return userService.getById(Long.valueOf(auth.getName()));
    }

    @PutMapping("/me")
    @Operation(summary = "Update own name and department (preserves frontend contract)")
    public User updateProfile(@Valid @RequestBody ProfileUpdateRequest request, Authentication auth) {
        return userService.updateProfile(Long.valueOf(auth.getName()), request);
    }

    @GetMapping("/users")
    @Operation(summary = "List users (staff see all; students see only themselves)")
    public List<User> list(Authentication auth) {
        return userService.listForUser(Long.valueOf(auth.getName()));
    }

    @GetMapping("/users/{id}")
    @PreAuthorize("hasAnyRole('LIBRARIAN','ADMIN') or #id.toString() == authentication.name")
    @Operation(summary = "Get user details by ID")
    public User getById(@PathVariable Long id) {
        return userService.getById(id);
    }

    @PostMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin creates a new student or librarian account")
    public User create(@Valid @RequestBody NewUserRequest request) {
        return userService.create(request);
    }

    @PutMapping("/users/{id}/active")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin activates or deactivates a user account")
    public User setActive(@PathVariable Long id, @Valid @RequestBody ActiveRequest request, Authentication auth) {
        return userService.setActive(id, request.active(), Long.valueOf(auth.getName()));
    }
}
