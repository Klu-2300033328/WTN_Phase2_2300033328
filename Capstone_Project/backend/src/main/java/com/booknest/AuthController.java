package com.booknest;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class AuthController {
    record Login(@NotBlank @Email(message = "must be a valid email address") String email,
                 @NotBlank String password,
                 Boolean remember) {}
    record NewUser(@NotBlank @Size(min = 2, max = 100) String name,
                   @NotBlank @Email(message = "must be a valid email address") String email,
                   @NotBlank @Size(min = 6, max = 72) String password,
                   @Size(max = 50) String studentId,
                   @Size(max = 100) String department,
                   String role) {}
    record Profile(@NotBlank @Size(min = 2, max = 100) String name,
                   @Size(max = 100) String department) {}
    record Active(@NotNull Boolean active) {}

    private final Users users;
    private final PasswordEncoder passwords;
    private final JwtEncoder jwt;

    AuthController(Users users, PasswordEncoder passwords, JwtEncoder jwt) {
        this.users = users;
        this.passwords = passwords;
        this.jwt = jwt;
    }

    @PostMapping("/auth/login")
    Map<String, Object> login(@Valid @RequestBody Login in) {
        User u = users.findByEmailIgnoreCase(in.email().trim())
            .filter(x -> x.active && passwords.matches(in.password(), x.passwordHash))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect."));
        return session(u, Boolean.TRUE.equals(in.remember()));
    }

    @PostMapping("/auth/register")
    Map<String, Object> register(@Valid @RequestBody NewUser in) {
        // The role in the request is ignored: public sign-up always creates a student.
        return session(create(in, "student"), true);
    }

    @PostMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    User add(@Valid @RequestBody NewUser in) {
        String role = in.role() == null ? "student" : in.role().trim().toLowerCase();
        if (!role.equals("student") && !role.equals("librarian"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role must be student or librarian.");
        return create(in, role);
    }

    @PutMapping("/users/{id}/active")
    @PreAuthorize("hasRole('ADMIN')")
    User active(@PathVariable Long id, @Valid @RequestBody Active in, Authentication auth) {
        if (id.toString().equals(auth.getName()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot deactivate yourself.");
        User u = users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        u.active = in.active();
        return users.save(u);
    }

    @PutMapping("/me")
    User profile(@Valid @RequestBody Profile in, Authentication auth) {
        User u = users.findById(Long.valueOf(auth.getName()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        u.name = in.name().trim();
        u.department = in.department() == null ? "" : in.department().trim();
        return users.save(u);
    }

    private User create(NewUser in, String role) {
        String email = in.email().trim().toLowerCase();
        if (users.findByEmailIgnoreCase(email).isPresent())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That email already has an account.");
        User u = new User();
        u.name = in.name().trim();
        u.email = email;
        u.passwordHash = passwords.encode(in.password());
        u.role = role;
        u.studentId = in.studentId() == null ? "" : in.studentId().trim();
        u.department = in.department() == null ? "" : in.department().trim();
        return users.save(u);
    }

    private Map<String, Object> session(User u, boolean remember) {
        Instant now = Instant.now();
        var claims = JwtClaimsSet.builder()
            .subject(u.id.toString())
            .claim("role", u.role)
            .claim("email", u.email)
            .issuedAt(now)
            .expiresAt(now.plus(remember ? Duration.ofDays(7) : Duration.ofHours(8))).build();
        var header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = jwt.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return Map.of("token", token, "user", u);
    }
}
