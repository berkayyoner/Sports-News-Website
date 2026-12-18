package com.siyahbeyaz.api.news;

import java.time.Instant;
import java.util.List;

// everything the staff edit screen needs, all languages included
public record NewsForm(
        Long id,
        Long categoryId,
        Long writerId,
        String imageUrl,
        NewsStatus status,
        Integer pinOrder,
        Instant publishedAt,
        List<NewsText> translations,
        Instant createdAt,
        Instant updatedAt) {

    static NewsForm from(News news) {
        return new NewsForm(
                news.getId(),
                news.getCategory().getId(),
                news.getWriter() == null ? null : news.getWriter().getId(),
                news.getImageUrl(),
                news.getStatus(),
                news.getPinOrder(),
                news.getPublishedAt(),
                news.getTranslations().stream().map(NewsText::from).toList(),
                news.getCreatedAt(),
                news.getUpdatedAt());
    }
}
