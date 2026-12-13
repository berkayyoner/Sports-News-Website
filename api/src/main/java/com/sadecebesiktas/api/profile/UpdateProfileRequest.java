package com.sadecebesiktas.api.profile;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank @Size(max = 100) String fullName,
        @Size(max = 500) String bio,
        @Size(max = 7) List<@Valid ProfileLink> socialLinks) {
}
