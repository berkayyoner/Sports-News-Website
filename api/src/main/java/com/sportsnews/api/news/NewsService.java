package com.sportsnews.api.news;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.cache.annotation.Cacheable;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientException;

import com.sportsnews.api.common.NotFoundException;
import com.sportsnews.api.common.PageResponse;
import com.sportsnews.api.common.SearchText;

// read side of the public site: only published news
@Service
@Transactional(readOnly = true)
public class NewsService {

    static final int MAX_PAGE_SIZE = 50;
    static final int MAX_LATEST = 20;

    // homepage lists, kept in Redis in production and cleared whenever news change
    static final String PINNED_CACHE = "pinnedNews";
    static final String LATEST_CACHE = "latestNews";

    private static final Sort NEWEST = Sort.by(Sort.Order.desc("publishedAt"), Sort.Order.desc("id"));
    private static final Sort OLDEST = Sort.by(Sort.Order.asc("publishedAt"), Sort.Order.asc("id"));

    private static final Logger log = LoggerFactory.getLogger(NewsService.class);

    private final NewsRepository news;
    private final ElasticNewsIndex elastic; // null unless Elasticsearch is switched on

    public NewsService(NewsRepository news, ObjectProvider<ElasticNewsIndex> elastic) {
        this.news = news;
        this.elastic = elastic.getIfAvailable();
    }

    public PageResponse<NewsSummary> list(Language language, String category, Long writer, String sort, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, MAX_PAGE_SIZE),
                "oldest".equals(sort) ? OLDEST : NEWEST);
        Page<News> result;
        if (writer != null) {
            result = news.findByStatusAndWriterId(NewsStatus.PUBLISHED, writer, pageable);
        } else if (category == null || category.isBlank()) {
            result = news.findByStatus(NewsStatus.PUBLISHED, pageable);
        } else {
            result = news.findByStatusAndCategorySlug(NewsStatus.PUBLISHED, category, pageable);
        }
        return PageResponse.of(result, n -> NewsSummary.from(n, language));
    }

    @Cacheable(PINNED_CACHE)
    public List<NewsSummary> pinned(Language language) {
        return news.findByPinOrderNotNullOrderByPinOrderAsc().stream()
                .map(n -> NewsSummary.from(n, language))
                .toList();
    }

    @Cacheable(LATEST_CACHE)
    public List<NewsSummary> latest(Language language, int limit) {
        return news.findByStatus(NewsStatus.PUBLISHED, PageRequest.of(0, Math.clamp(limit, 1, MAX_LATEST), NEWEST))
                .map(n -> NewsSummary.from(n, language))
                .toList();
    }

    public PageResponse<NewsSummary> search(String q, Language language, int page, int size) {
        String query = SearchText.normalize(q);
        if (query.length() < 2) throw new IllegalArgumentException("QUERY_TOO_SHORT");
        page = Math.max(page, 0);
        size = Math.clamp(size, 1, MAX_PAGE_SIZE);

        if (elastic != null) {
            try {
                return searchElastic(query, language, page, size);
            } catch (RestClientException e) {
                log.warn("Elasticsearch search failed, using the database: {}", e.getMessage());
            }
        }
        Page<News> result = news.search(NewsStatus.PUBLISHED, "%" + query + "%", PageRequest.of(page, size, NEWEST));
        return PageResponse.of(result, n -> NewsSummary.from(n, language));
    }

    private PageResponse<NewsSummary> searchElastic(String query, Language language, int page, int size) {
        ElasticNewsIndex.Hits hits = elastic.search(query, page, size);
        Map<Long, News> found = news.findAllById(hits.ids()).stream()
                .collect(Collectors.toMap(News::getId, Function.identity()));
        // keep the relevance order from Elasticsearch, skip anything unpublished since indexing
        List<NewsSummary> items = hits.ids().stream()
                .map(found::get)
                .filter(Objects::nonNull)
                .filter(News::isPublished)
                .map(n -> NewsSummary.from(n, language))
                .toList();
        int totalPages = (int) Math.ceil((double) hits.total() / size);
        return new PageResponse<>(items, page, size, hits.total(), totalPages);
    }

    public NewsDetail get(Long id, Language language) {
        return news.findByIdAndStatus(id, NewsStatus.PUBLISHED)
                .map(n -> NewsDetail.from(n, language))
                .orElseThrow(() -> new NotFoundException("NEWS_NOT_FOUND"));
    }
}
