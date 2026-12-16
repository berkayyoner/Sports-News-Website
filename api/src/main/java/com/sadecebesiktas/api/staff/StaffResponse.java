package com.sadecebesiktas.api.staff;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;

import com.sadecebesiktas.api.user.User;

public record StaffResponse(
        Long id,
        String fullName,
        String email,
        String photoUrl,
        boolean superUser,
        List<Group> groups,
        Instant createdAt,
        Instant updatedAt) {

    public record Group(Long id, String name) {
    }

    static StaffResponse from(User user) {
        return new StaffResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhotoUrl(),
                user.isSuperUser(),
                user.getGroups().stream()
                        .map(g -> new Group(g.getId(), g.getName()))
                        .sorted(Comparator.comparing(Group::name))
                        .toList(),
                user.getCreatedAt(),
                user.getUpdatedAt());
    }
}
