package com.booknest.user.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.booknest.user.dto.UserDtos.NewUserRequest;
import com.booknest.user.dto.UserDtos.ProfileUpdateRequest;
import com.booknest.user.entity.User;
import com.booknest.user.repository.UserRepository;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {
    @Mock UserRepository users;
    @Mock PasswordEncoder passwords;

    UserService service;

    @BeforeEach
    void setUp() {
        service = new UserService(users, passwords);
    }

    @Test
    void preventSelfDeactivation() {
        assertThrows(ResponseStatusException.class, () -> service.setActive(5L, false, 5L));
    }

    @Test
    void rejectAdminCreationViaUserEndpoint() {
        assertThrows(ResponseStatusException.class,
            () -> service.create(new NewUserRequest("Bob", "bob@test.com", "secret12", "", "", "admin")));
    }

    @Test
    void updateProfileTrimsFields() {
        User u = new User();
        u.id = 2L;
        u.name = "Old";
        u.department = "Math";
        when(users.findById(2L)).thenReturn(Optional.of(u));
        when(users.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        User updated = service.updateProfile(2L, new ProfileUpdateRequest("  Asha  ", "  Computer Science "));
        assertEquals("Asha", updated.name);
        assertEquals("Computer Science", updated.department);
    }
}
