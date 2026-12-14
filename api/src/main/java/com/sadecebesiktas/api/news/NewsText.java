package com.sadecebesiktas.api.news;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// title, summary and body of a news item in one language
public record NewsText(
        @NotNull Language language,
        @NotBlank @Size(max = 200) String title,
        @Size(max = 500) String summary,
        @NotBlank @Size(max = 20000) String content) {

    static NewsText from(NewsTranslation t) {
        return new NewsText(t.getLanguage(), t.getTitle(), t.getSummary(), t.getContent());
    }
}
