package com.booknest.user.service;

import com.booknest.user.dto.UserDtos.*;
import com.booknest.user.entity.User;
import com.booknest.user.repository.UserRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserService {
    private final UserRepository users;
    private final PasswordEncoder passwords;

    public UserService(UserRepository users, PasswordEncoder passwords) {
        this.users = users;
        this.passwords = passwords;
    }

    public User getById(Long id) {
        return users.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));
    }

    public List<User> listForUser(Long requesterId) {
        User me = getById(requesterId);
        return "student".equals(me.role) ? List.of(me) : users.findAll();
    }

    @Transactional
    public User create(NewUserRequest in) {
        String role = in.role() == null ? "student" : in.role().trim().toLowerCase();
        if (!role.equals("student") && !role.equals("librarian")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role must be student or librarian.");
        }
        String email = in.email().trim().toLowerCase();
        if (users.findByEmailIgnoreCase(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That email already has an account.");
        }
        User u = new User();
        u.name = in.name().trim();
        u.email = email;
        u.passwordHash = passwords.encode(in.password());
        u.role = role;
        u.active = true;
        u.studentId = in.studentId() == null ? "" : in.studentId().trim();
        u.department = in.department() == null ? "" : in.department().trim();
        return users.save(u);
    }

    @Transactional
    public User setActive(Long targetId, boolean active, Long actorId) {
        if (targetId.equals(actorId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot deactivate yourself.");
        }
        User u = getById(targetId);
        u.active = active;
        return users.save(u);
    }

    @Transactional
    public User updateProfile(Long userId, ProfileUpdateRequest in) {
        User u = getById(userId);
        u.name = in.name().trim();
        u.department = in.department() == null ? "" : in.department().trim();
        return users.save(u);
    }
}
