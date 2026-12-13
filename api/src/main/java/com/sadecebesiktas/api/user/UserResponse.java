package com.sadecebesiktas.api.user;

// what the front-end is allowed to see about a user
public record UserResponse(Long id, String fullName, String email, Role role, String photoUrl) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getRole(), user.getPhotoUrl());
    }
}
