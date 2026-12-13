package com.sadecebesiktas.api.profile;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sadecebesiktas.api.common.NotFoundException;
import com.sadecebesiktas.api.user.User;
import com.sadecebesiktas.api.user.UserRepository;

@Service
public class ProfileService {

    private final UserRepository users;

    public ProfileService(UserRepository users) {
        this.users = users;
    }

    @Transactional(readOnly = true)
    public ProfileResponse get(Long id) {
        return ProfileResponse.from(find(id));
    }

    @Transactional
    public ProfileResponse update(Long id, UpdateProfileRequest request) {
        List<ProfileLink> links = request.socialLinks() == null ? List.of() : request.socialLinks();

        // one link per platform keeps the profile tidy
        Set<SocialPlatform> seen = new HashSet<>();
        for (ProfileLink link : links) {
            if (!seen.add(link.platform())) throw new IllegalArgumentException("DUPLICATE_PLATFORM");
        }

        User user = find(id);
        user.setFullName(request.fullName().trim());
        user.setBio(request.bio() == null || request.bio().isBlank() ? null : request.bio().trim());
        user.getSocialLinks().clear();
        links.forEach(l -> user.getSocialLinks().add(new SocialLink(l.platform(), l.url().trim())));
        return ProfileResponse.from(user);
    }

    User find(Long id) {
        return users.findById(id).orElseThrow(() -> new NotFoundException("USER_NOT_FOUND"));
    }
}
