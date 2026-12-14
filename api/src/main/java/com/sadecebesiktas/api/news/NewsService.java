package com.sadecebesiktas.api.news;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sadecebesiktas.api.common.NotFoundException;
import com.sadecebesiktas.api.common.PageResponse;

// read side of the public site: only published news
@Service
@Transactional(readOnly = true)
public class NewsService {

    static final int MAX_PAGE_SIZE = 50;
    static final int MAX_LATEST = 20;

    private static final Sort NEWEST = Sort.by(Sort.Order.desc("publishedAt"), Sort.Order.desc("id"));
    private static final Sort OLDEST = Sort.by(Sort.Order.asc("publishedAt"), Sort.Order.asc("id"));

    private final NewsRepository news;

    public NewsService(NewsRepository news) {
        this.news = news;
    }

    public PageResponse<NewsSummary> list(Language language, String category, String sort, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, MAX_PAGE_SIZE),
                "oldest".equals(sort) ? OLDEST : NEWEST);
        Page<News> result = category == null || category.isBlank()
                ? news.findByStatus(NewsStatus.PUBLISHED, pageable)
                : news.findByStatusAndCategorySlug(NewsStatus.PUBLISHED, category, pageable);
        return PageResponse.of(result, n -> NewsSummary.from(n, language));
    }

    public List<NewsSummary> pinned(Language language) {
        return news.findByPinOrderNotNullOrderByPinOrderAsc().stream()
                .map(n -> NewsSummary.from(n, language))
                .toList();
    }

    public List<NewsSummary> latest(Language language, int limit) {
        return news.findByStatus(NewsStatus.PUBLISHED, PageRequest.of(0, Math.clamp(limit, 1, MAX_LATEST), NEWEST))
                .map(n -> NewsSummary.from(n, language))
                .toList();
    }

    public NewsDetail get(Long id, Language language) {
        return news.findByIdAndStatus(id, NewsStatus.PUBLISHED)
                .map(n -> NewsDetail.from(n, language))
                .orElseThrow(() -> new NotFoundException("NEWS_NOT_FOUND"));
    }
}
