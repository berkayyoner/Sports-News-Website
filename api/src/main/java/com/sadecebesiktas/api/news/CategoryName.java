package com.sadecebesiktas.api.news;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CategoryName(
        @NotNull Language language,
        @NotBlank @Size(max = 60) String name) {

    static CategoryName from(CategoryTranslation t) {
        return new CategoryName(t.getLanguage(), t.getName());
    }
}
