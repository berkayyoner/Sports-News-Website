package com.sportsnews.api.news;

import java.io.Serializable;

// category as the public site shows it, name already in the requested language
public record CategoryResponse(Long id, String slug, String name) implements Serializable {

    public static CategoryResponse from(Category category, Language language) {
        return new CategoryResponse(category.getId(), category.getSlug(), category.nameIn(language));
    }
}
