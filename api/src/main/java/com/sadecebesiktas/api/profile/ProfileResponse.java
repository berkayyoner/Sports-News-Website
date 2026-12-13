package com.sadecebesiktas.api.profile;

import java.time.Instant;
import java.util.List;

import com.sadecebesiktas.api.user.User;

// public view of a user: no email, no role
public record ProfileResponse(
        Long id,
        String fullName,
        String bio,
        String photoUrl,
        List<ProfileLink> socialLinks,
        Instant joinedAt) {

    public static ProfileResponse from(User user) {
        return new ProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getBio(),
                user.getPhotoUrl(),
                user.getSocialLinks().stream().map(ProfileLink::from).toList(),
                user.getCreatedAt());
    }
}
