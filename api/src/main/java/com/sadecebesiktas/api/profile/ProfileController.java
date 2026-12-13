package com.sadecebesiktas.api.profile;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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

    static Long currentUserId(Authentication auth) {
        return Long.valueOf(auth.getName());
    }
}
