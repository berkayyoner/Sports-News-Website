package com.sadecebesiktas.api.profile;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.sadecebesiktas.api.common.NotFoundException;
import com.sadecebesiktas.api.user.User;
import com.sadecebesiktas.api.user.UserRepository;

@Service
public class ProfileService {

    private final UserRepository users;
    private final PhotoStorage photos;

    public ProfileService(UserRepository users, PhotoStorage photos) {
        this.users = users;
        this.photos = photos;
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

    @Transactional
    public ProfileResponse changePhoto(Long id, MultipartFile file) {
        User user = find(id);
        String old = user.getPhoto();
        user.setPhoto(photos.save(id, file));
        photos.delete(old);
        return ProfileResponse.from(user);
    }

    @Transactional
    public ProfileResponse removePhoto(Long id) {
        User user = find(id);
        photos.delete(user.getPhoto());
        user.setPhoto(null);
        return ProfileResponse.from(user);
    }

    User find(Long id) {
        return users.findById(id).orElseThrow(() -> new NotFoundException("USER_NOT_FOUND"));
    }
}
