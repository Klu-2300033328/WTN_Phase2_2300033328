package com.wipro.capstone.student.controller;

import com.wipro.capstone.student.model.Role;
import com.wipro.capstone.student.model.UserAccount;
import com.wipro.capstone.student.repository.UserAccountRepository;
import com.wipro.capstone.student.security.JwtUtil;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
@Tag(name = "Authentication", description = "JWT Login and Registration APIs")
public class AuthController {
    private final UserAccountRepository users;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;

    public AuthController(UserAccountRepository users, PasswordEncoder encoder, JwtUtil jwtUtil) {
        this.users = users; this.encoder = encoder; this.jwtUtil = jwtUtil;
    }

    public record LoginReq(@NotBlank @Email String email, @NotBlank String password) {}
    public record RegisterReq(@NotBlank String fullName, @NotBlank @Email String email,
                              @NotBlank @Size(min = 6) String password, Role role) {}

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginReq req) {
        UserAccount u = users.findByEmailIgnoreCase(req.email().trim())
                .filter(acc -> encoder.matches(req.password(), acc.getPasswordHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        String token = jwtUtil.generateToken(u.getEmail(), u.getFullName(), u.getRole());
        return Map.of("token", token, "fullName", u.getFullName(), "email", u.getEmail(), "role", u.getRole());
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@Valid @RequestBody RegisterReq req) {
        if (users.existsByEmailIgnoreCase(req.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }
        Role role = req.role() != null ? req.role() : Role.STUDENT;
        UserAccount u = users.save(new UserAccount(req.fullName().trim(), req.email().trim().toLowerCase(),
                encoder.encode(req.password()), role));
        String token = jwtUtil.generateToken(u.getEmail(), u.getFullName(), u.getRole());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("token", token, "fullName", u.getFullName(), "email", u.getEmail(), "role", u.getRole()));
    }
}
