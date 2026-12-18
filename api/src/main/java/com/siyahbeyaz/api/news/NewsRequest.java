package com.siyahbeyaz.api.news;

import java.time.Instant;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record NewsRequest(
        @NotNull Long categoryId,
        Long writerId,
        @Size(max = 500) String imageUrl,
        @NotNull NewsStatus status,
        // optional, for news that were published somewhere else earlier
        Instant publishedAt,
        @NotEmpty List<@Valid NewsText> translations) {
}
