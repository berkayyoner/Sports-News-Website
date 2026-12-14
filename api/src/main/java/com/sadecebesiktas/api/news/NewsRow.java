package com.sadecebesiktas.api.news;

import java.time.Instant;

// one line of the staff news table, in Turkish
public record NewsRow(
        Long id,
        String title,
        String category,
        NewsStatus status,
        Integer pinOrder,
        Instant publishedAt,
        Instant updatedAt) {

    static NewsRow from(News news) {
        return new NewsRow(
                news.getId(),
                news.textIn(Language.TR).getTitle(),
                news.getCategory().nameIn(Language.TR),
                news.getStatus(),
                news.getPinOrder(),
                news.getPublishedAt(),
                news.getUpdatedAt());
    }
}
