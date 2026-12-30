package com.booknest.auth.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.booknest.auth.dto.AuthDtos.LoginRequest;
import com.booknest.auth.dto.AuthDtos.RegisterRequest;
import com.booknest.auth.entity.UserAccount;
import com.booknest.auth.repository.UserAccountRepository;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock UserAccountRepository users;
    @Mock PasswordEncoder passwords;
    @Mock JwtEncoder jwtEncoder;
    @Mock JwtDecoder jwtDecoder;

    AuthService service;

    @BeforeEach
    void setUp() {
        service = new AuthService(users, passwords, jwtEncoder, jwtDecoder);
    }

    @Test
    void loginReturnsTokenForActiveUserWithValidPassword() {
        UserAccount u = new UserAccount();
        u.id = 1L;
        u.email = "student@booknest.test";
        u.passwordHash = "hashed";
        u.role = "student";
        u.active = true;

        when(users.findByEmailIgnoreCase("student@booknest.test")).thenReturn(Optional.of(u));
        when(passwords.matches("demo123", "hashed")).thenReturn(true);
        Jwt mockJwt = mock(Jwt.class);
        when(mockJwt.getTokenValue()).thenReturn("jwt-token-123");
        when(jwtEncoder.encode(any())).thenReturn(mockJwt);

        Map<String, Object> result = service.login(new LoginRequest("student@booknest.test", "demo123", true));
        assertEquals("jwt-token-123", result.get("token"));
        assertEquals(u, result.get("user"));
    }

    @Test
    void loginRejectsWrongPasswordOrInactiveUser() {
        UserAccount u = new UserAccount();
        u.id = 1L;
        u.email = "student@booknest.test";
        u.passwordHash = "hashed";
        u.active = false;

        when(users.findByEmailIgnoreCase("student@booknest.test")).thenReturn(Optional.of(u));
        assertThrows(ResponseStatusException.class,
            () -> service.login(new LoginRequest("student@booknest.test", "demo123", false)));
    }

    @Test
    void registerAlwaysAssignsStudentRoleAndBlocksDuplicateEmail() {
        when(users.findByEmailIgnoreCase("new@booknest.test")).thenReturn(Optional.empty());
        when(passwords.encode("secret12")).thenReturn("encoded");
        when(users.save(any(UserAccount.class))).thenAnswer(inv -> {
            UserAccount saved = inv.getArgument(0);
            saved.id = 10L;
            return saved;
        });
        Jwt mockJwt = mock(Jwt.class);
        when(mockJwt.getTokenValue()).thenReturn("tok");
        when(jwtEncoder.encode(any())).thenReturn(mockJwt);

        Map<String, Object> res = service.register(new RegisterRequest("New Student", "new@booknest.test", "secret12", "BN-01", "CS"));
        UserAccount created = (UserAccount) res.get("user");
        assertEquals("student", created.role);
        assertEquals("tok", res.get("token"));

        when(users.findByEmailIgnoreCase("new@booknest.test")).thenReturn(Optional.of(created));
        assertThrows(ResponseStatusException.class,
            () -> service.register(new RegisterRequest("Dup", "new@booknest.test", "secret12", "BN-02", "CS")));
    }
}
