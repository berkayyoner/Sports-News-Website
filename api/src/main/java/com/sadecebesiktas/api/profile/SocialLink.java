package com.sadecebesiktas.api.profile;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;

// Links live and die with their user, so they are a plain element collection, not an entity.
@Embeddable
public class SocialLink {

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SocialPlatform platform;

    @Column(nullable = false)
    private String url;

    protected SocialLink() {
    }

    public SocialLink(SocialPlatform platform, String url) {
        this.platform = platform;
        this.url = url;
    }

    public SocialPlatform getPlatform() { return platform; }
    public String getUrl() { return url; }
}
