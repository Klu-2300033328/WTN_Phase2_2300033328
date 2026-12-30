package com.booknest.auth.controller;

import com.booknest.auth.dto.AuthDtos.LoginRequest;
import com.booknest.auth.dto.AuthDtos.RegisterRequest;
import com.booknest.auth.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Login, student registration, and JWT token validation")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate student, librarian, or admin and issue JWT")
    public Map<String, Object> login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/register")
    @Operation(summary = "Register a new student account and issue JWT")
    public Map<String, Object> register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @GetMapping("/validate")
    @Operation(summary = "Validate a Bearer JWT token")
    public Map<String, Object> validate(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        return authService.validateToken(authHeader);
    }
}
