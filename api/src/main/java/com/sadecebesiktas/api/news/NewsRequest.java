package com.sadecebesiktas.api.news;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record NewsRequest(
        @NotNull Long categoryId,
        @Size(max = 500) String imageUrl,
        @NotNull NewsStatus status,
        @NotEmpty List<@Valid NewsText> translations) {
}
