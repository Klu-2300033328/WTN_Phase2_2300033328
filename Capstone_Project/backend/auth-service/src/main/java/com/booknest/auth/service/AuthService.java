package com.booknest.auth.service;

import com.booknest.auth.dto.AuthDtos.LoginRequest;
import com.booknest.auth.dto.AuthDtos.RegisterRequest;
import com.booknest.auth.entity.UserAccount;
import com.booknest.auth.repository.UserAccountRepository;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {
    private final UserAccountRepository users;
    private final PasswordEncoder passwords;
    private final JwtEncoder jwtEncoder;
    private final JwtDecoder jwtDecoder;

    public AuthService(UserAccountRepository users, PasswordEncoder passwords,
                       JwtEncoder jwtEncoder, JwtDecoder jwtDecoder) {
        this.users = users;
        this.passwords = passwords;
        this.jwtEncoder = jwtEncoder;
        this.jwtDecoder = jwtDecoder;
    }

    public Map<String, Object> login(LoginRequest in) {
        UserAccount u = users.findByEmailIgnoreCase(in.email().trim())
            .filter(x -> x.active && passwords.matches(in.password(), x.passwordHash))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect."));
        return issueSession(u, Boolean.TRUE.equals(in.remember()));
    }

    @Transactional
    public Map<String, Object> register(RegisterRequest in) {
        String email = in.email().trim().toLowerCase();
        if (users.findByEmailIgnoreCase(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That email already has an account.");
        }
        UserAccount u = new UserAccount();
        u.name = in.name().trim();
        u.email = email;
        u.passwordHash = passwords.encode(in.password());
        // Public registration always assigns student role (prevents privilege escalation).
        u.role = "student";
        u.active = true;
        u.studentId = in.studentId() == null ? "" : in.studentId().trim();
        u.department = in.department() == null ? "" : in.department().trim();
        return issueSession(users.save(u), true);
    }

    public Map<String, Object> validateToken(String bearerHeader) {
        if (bearerHeader == null || !bearerHeader.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing Bearer token.");
        }
        try {
            Jwt jwt = jwtDecoder.decode(bearerHeader.substring(7));
            Long userId = Long.valueOf(jwt.getSubject());
            UserAccount u = users.findById(userId)
                .filter(x -> x.active)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account is inactive or not found."));
            return Map.of(
                "valid", true,
                "userId", u.id,
                "email", u.email,
                "role", u.role,
                "name", u.name
            );
        } catch (JwtException | IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid or expired token.");
        }
    }

    private Map<String, Object> issueSession(UserAccount u, boolean remember) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .subject(u.id.toString())
            .claim("role", u.role)
            .claim("email", u.email)
            .issuedAt(now)
            .expiresAt(now.plus(remember ? Duration.ofDays(7) : Duration.ofHours(8)))
            .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return Map.of("token", token, "user", u);
    }
}
