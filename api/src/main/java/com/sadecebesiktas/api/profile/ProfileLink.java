package com.sadecebesiktas.api.profile;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ProfileLink(
        @NotNull SocialPlatform platform,
        @NotBlank @Size(max = 255) @Pattern(regexp = "https?://[^\\s]+", message = "INVALID_URL") String url) {

    static ProfileLink from(SocialLink link) {
        return new ProfileLink(link.getPlatform(), link.getUrl());
    }
}
