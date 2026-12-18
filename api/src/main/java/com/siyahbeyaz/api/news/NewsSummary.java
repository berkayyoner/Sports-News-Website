package com.siyahbeyaz.api.news;

import java.io.Serializable;
import java.time.Instant;

// a news card on the public site; serializable so lists can live in the cache
public record NewsSummary(
        Long id,
        String title,
        String summary,
        String imageUrl,
        CategoryResponse category,
        Long writerId,
        String writerName,
        Instant publishedAt) implements Serializable {

    static NewsSummary from(News news, Language language) {
        NewsTranslation text = news.textIn(language);
        return new NewsSummary(
                news.getId(),
                text.getTitle(),
                text.getSummary(),
                news.getImageUrl(),
                CategoryResponse.from(news.getCategory(), language),
                news.getWriter() == null ? null : news.getWriter().getId(),
                news.getWriter() == null ? null : news.getWriter().getName(),
                news.getPublishedAt());
    }
}
