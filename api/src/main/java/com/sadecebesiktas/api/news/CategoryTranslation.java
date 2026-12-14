package com.sadecebesiktas.api.news;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;

@Embeddable
public class CategoryTranslation {

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 5)
    private Language language;

    @Column(nullable = false, length = 60)
    private String name;

    protected CategoryTranslation() {
    }

    public CategoryTranslation(Language language, String name) {
        this.language = language;
        this.name = name;
    }

    public Language getLanguage() { return language; }
    public String getName() { return name; }
}
