package com.sadecebesiktas.api.news;

import java.util.ArrayList;
import java.util.List;

import org.hibernate.annotations.SQLRestriction;

import com.sadecebesiktas.api.common.BaseEntity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;

@Entity
@Table(name = "categories")
@SQLRestriction("deleted = false")
public class Category extends BaseEntity {

    // used in urls, e.g. /?category=futbol
    @Column(nullable = false, unique = true, length = 60)
    private String slug;

    @ElementCollection
    @CollectionTable(name = "category_translations", joinColumns = @JoinColumn(name = "category_id"))
    private List<CategoryTranslation> translations = new ArrayList<>();

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public List<CategoryTranslation> getTranslations() { return translations; }

    public String nameIn(Language language) {
        return Translations.pick(translations, CategoryTranslation::getLanguage, language)
                .map(CategoryTranslation::getName)
                .orElse(slug);
    }
}
