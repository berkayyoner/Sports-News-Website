package com.sadecebesiktas.api.news;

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

    private final NewsRepository news;

    public NewsService(NewsRepository news) {
        this.news = news;
    }

    public PageResponse<NewsSummary> list(Language language, String category, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, MAX_PAGE_SIZE),
                Sort.by(Sort.Order.desc("publishedAt"), Sort.Order.desc("id")));
        Page<News> result = category == null || category.isBlank()
                ? news.findByStatus(NewsStatus.PUBLISHED, pageable)
                : news.findByStatusAndCategorySlug(NewsStatus.PUBLISHED, category, pageable);
        return PageResponse.of(result, n -> NewsSummary.from(n, language));
    }

    public NewsDetail get(Long id, Language language) {
        return news.findByIdAndStatus(id, NewsStatus.PUBLISHED)
                .map(n -> NewsDetail.from(n, language))
                .orElseThrow(() -> new NotFoundException("NEWS_NOT_FOUND"));
    }
}
