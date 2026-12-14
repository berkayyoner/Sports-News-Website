package com.sadecebesiktas.api.news;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Lob;

@Embeddable
public class NewsTranslation {

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 5)
    private Language language;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 500)
    private String summary;

    @Lob
    @Column(nullable = false)
    private String content;

    protected NewsTranslation() {
    }

    public NewsTranslation(Language language, String title, String summary, String content) {
        this.language = language;
        this.title = title;
        this.summary = summary;
        this.content = content;
    }

    public Language getLanguage() { return language; }
    public String getTitle() { return title; }
    public String getSummary() { return summary; }
    public String getContent() { return content; }
}
