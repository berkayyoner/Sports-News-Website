package com.sadecebesiktas.api.profile;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/profiles")
public class ProfileController {

    private final ProfileService profiles;

    public ProfileController(ProfileService profiles) {
        this.profiles = profiles;
    }

    @GetMapping("/{id}")
    public ProfileResponse get(@PathVariable Long id) {
        return profiles.get(id);
    }

    @PutMapping("/me")
    public ProfileResponse update(Authentication auth, @Valid @RequestBody UpdateProfileRequest request) {
        return profiles.update(currentUserId(auth), request);
    }

    @PostMapping("/me/photo")
    public ProfileResponse uploadPhoto(Authentication auth, @RequestParam("file") MultipartFile file) {
        return profiles.changePhoto(currentUserId(auth), file);
    }

    @DeleteMapping("/me/photo")
    public ProfileResponse removePhoto(Authentication auth) {
        return profiles.removePhoto(currentUserId(auth));
    }

    static Long currentUserId(Authentication auth) {
        return Long.valueOf(auth.getName());
    }
}
