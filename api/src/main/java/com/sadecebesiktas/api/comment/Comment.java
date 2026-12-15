package com.sadecebesiktas.api.comment;

import org.hibernate.annotations.SQLRestriction;

import com.sadecebesiktas.api.common.BaseEntity;
import com.sadecebesiktas.api.user.User;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "news_comments", indexes = @Index(name = "ix_news_comments_news", columnList = "news_id"))
@SQLRestriction("deleted = false")
public class Comment extends BaseEntity {

    static final int MAX_LENGTH = 1000;

    @Column(name = "news_id", nullable = false)
    private Long newsId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_id")
    private User author;

    @Column(nullable = false, length = MAX_LENGTH)
    private String text;

    protected Comment() {
    }

    public Comment(Long newsId, User author, String text) {
        this.newsId = newsId;
        this.author = author;
        this.text = text;
    }

    public Long getNewsId() { return newsId; }
    public User getAuthor() { return author; }
    public String getText() { return text; }
}
