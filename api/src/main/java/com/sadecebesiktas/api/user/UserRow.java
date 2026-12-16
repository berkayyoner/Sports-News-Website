package com.sadecebesiktas.api.user;

import java.time.Instant;

// one line of the user accounts table in the staff panel
public record UserRow(Long id, String fullName, String email, Role role, String photoUrl, Instant createdAt) {

    static UserRow from(User user) {
        return new UserRow(user.getId(), user.getFullName(), user.getEmail(), user.getRole(), user.getPhotoUrl(),
                user.getCreatedAt());
    }
}
