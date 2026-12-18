package com.sportsnews.api.news;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import org.hibernate.annotations.SQLRestriction;

import com.sportsnews.api.common.BaseEntity;
import com.sportsnews.api.writer.Writer;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "news")
@SQLRestriction("deleted = false")
public class News extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id")
    private Category category;

    // set when the news is a column
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "writer_id")
    private Writer writer;

    @Column(length = 500)
    private String imageUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private NewsStatus status = NewsStatus.DRAFT;

    // set the first time the news goes live
    private Instant publishedAt;

    // staff member who wrote it
    private Long authorId;

    // 1, 2 or 3 while pinned to the top of the homepage, null otherwise
    private Integer pinOrder;

    @ElementCollection
    @CollectionTable(name = "news_translations", joinColumns = @JoinColumn(name = "news_id"))
    private List<NewsTranslation> translations = new ArrayList<>();

    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }

    public Writer getWriter() { return writer; }
    public void setWriter(Writer writer) { this.writer = writer; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public NewsStatus getStatus() { return status; }
    public void setStatus(NewsStatus status) { this.status = status; }

    public Instant getPublishedAt() { return publishedAt; }
    public void setPublishedAt(Instant publishedAt) { this.publishedAt = publishedAt; }

    public Long getAuthorId() { return authorId; }
    public void setAuthorId(Long authorId) { this.authorId = authorId; }

    public Integer getPinOrder() { return pinOrder; }
    public void setPinOrder(Integer pinOrder) { this.pinOrder = pinOrder; }

    public List<NewsTranslation> getTranslations() { return translations; }

    public boolean isPublished() {
        return status == NewsStatus.PUBLISHED;
    }

    public NewsTranslation textIn(Language language) {
        return Translations.pick(translations, NewsTranslation::getLanguage, language).orElseThrow();
    }
}
