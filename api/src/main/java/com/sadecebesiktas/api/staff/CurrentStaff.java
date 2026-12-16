package com.sadecebesiktas.api.staff;

import java.util.List;

import com.sadecebesiktas.api.user.User;

// the signed-in staff member, the panel hides what is not in permissions
public record CurrentStaff(
        Long id,
        String fullName,
        String email,
        String photoUrl,
        boolean superUser,
        List<Permission> permissions) {

    static CurrentStaff from(User user) {
        return new CurrentStaff(user.getId(), user.getFullName(), user.getEmail(), user.getPhotoUrl(),
                user.isSuperUser(), List.copyOf(user.getPermissions()));
    }
}
