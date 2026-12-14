package com.sadecebesiktas.api.news;

import java.util.List;

import jakarta.validation.constraints.NotNull;

public record PinnedRequest(@NotNull List<@NotNull Long> ids) {
}
