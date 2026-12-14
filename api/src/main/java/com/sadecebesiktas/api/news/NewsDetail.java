package com.sadecebesiktas.api.news;

import java.time.Instant;

public record NewsDetail(
        Long id,
        String title,
        String summary,
        String content,
        String imageUrl,
        CategoryResponse category,
        Instant publishedAt,
        Instant updatedAt) {

    static NewsDetail from(News news, Language language) {
        NewsTranslation text = news.textIn(language);
        return new NewsDetail(
                news.getId(),
                text.getTitle(),
                text.getSummary(),
                text.getContent(),
                news.getImageUrl(),
                CategoryResponse.from(news.getCategory(), language),
                news.getPublishedAt(),
                news.getUpdatedAt());
    }
}
