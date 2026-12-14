package com.sadecebesiktas.api.news;

import java.util.List;

// category with every translation, for the staff panel
public record CategoryForm(Long id, String slug, List<CategoryName> names) {

    static CategoryForm from(Category category) {
        return new CategoryForm(category.getId(), category.getSlug(),
                category.getTranslations().stream().map(CategoryName::from).toList());
    }
}
