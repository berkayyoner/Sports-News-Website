package com.sportsnews.api.news;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.List;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sportsnews.api.common.NotFoundException;
import com.sportsnews.api.common.PageResponse;
import com.sportsnews.api.writer.WriterService;

// write side used by the staff panel, sees drafts too
@Service
public class NewsAdminService {

    static final int MAX_PINNED = 3;

    private final NewsRepository news;
    private final CategoryService categories;
    private final WriterService writers;
    private final ElasticNewsIndex elastic; // null unless Elasticsearch is switched on

    public NewsAdminService(NewsRepository news, CategoryService categories, WriterService writers,
            ObjectProvider<ElasticNewsIndex> elastic) {
        this.news = news;
        this.categories = categories;
        this.writers = writers;
        this.elastic = elastic.getIfAvailable();
    }

    @Transactional(readOnly = true)
    public PageResponse<NewsRow> list(NewsStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, NewsService.MAX_PAGE_SIZE),
                Sort.by(Sort.Order.desc("updatedAt"), Sort.Order.desc("id")));
        return PageResponse.of(status == null ? news.findAll(pageable) : news.findByStatus(status, pageable), NewsRow::from);
    }

    @Transactional(readOnly = true)
    public NewsForm get(Long id) {
        return NewsForm.from(find(id));
    }

    @Transactional
    @CacheEvict(cacheNames = { NewsService.PINNED_CACHE, NewsService.LATEST_CACHE }, allEntries = true)
    public NewsForm create(NewsRequest request, Long authorId) {
        News item = new News();
        item.setAuthorId(authorId);
        apply(item, request);
        news.save(item);
        reindex(item);
        return NewsForm.from(item);
    }

    @Transactional
    @CacheEvict(cacheNames = { NewsService.PINNED_CACHE, NewsService.LATEST_CACHE }, allEntries = true)
    public NewsForm update(Long id, NewsRequest request) {
        News item = find(id);
        apply(item, request);
        // flush now so updatedAt in the response is the new one
        news.saveAndFlush(item);
        reindex(item);
        return NewsForm.from(item);
    }

    @Transactional
    @CacheEvict(cacheNames = { NewsService.PINNED_CACHE, NewsService.LATEST_CACHE }, allEntries = true)
    public void delete(Long id) {
        News item = find(id);
        item.setDeleted(true);
        item.setPinOrder(null);
        reindex(item);
    }

    @Transactional(readOnly = true)
    public List<NewsRow> pinned() {
        return news.findByPinOrderNotNullOrderByPinOrderAsc().stream().map(NewsRow::from).toList();
    }

    // replaces the whole pinned list, ids in the order they should appear
    @Transactional
    @CacheEvict(cacheNames = NewsService.PINNED_CACHE, allEntries = true)
    public List<NewsRow> setPinned(List<Long> ids) {
        List<Long> unique = List.copyOf(new LinkedHashSet<>(ids));
        if (unique.size() > MAX_PINNED) throw new IllegalArgumentException("TOO_MANY_PINNED");

        List<News> chosen = unique.stream().map(this::find).toList();
        if (chosen.stream().anyMatch(n -> !n.isPublished())) throw new IllegalArgumentException("NEWS_NOT_PUBLISHED");

        news.findByPinOrderNotNullOrderByPinOrderAsc().forEach(n -> n.setPinOrder(null));
        for (int i = 0; i < chosen.size(); i++) {
            chosen.get(i).setPinOrder(i + 1);
        }
        return chosen.stream().map(NewsRow::from).toList();
    }

    News find(Long id) {
        return news.findById(id).orElseThrow(() -> new NotFoundException("NEWS_NOT_FOUND"));
    }

    private void apply(News item, NewsRequest request) {
        Translations.check(request.translations(), NewsText::language);

        item.setCategory(categories.find(request.categoryId()));
        item.setWriter(request.writerId() == null ? null : writers.find(request.writerId()));
        item.setImageUrl(blankToNull(request.imageUrl()));
        item.setStatus(request.status());
        if (item.isPublished() && item.getPublishedAt() == null) {
            item.setPublishedAt(Instant.now());
        }
        if (item.isPublished() && request.publishedAt() != null) {
            item.setPublishedAt(request.publishedAt());
        }
        if (!item.isPublished()) {
            item.setPinOrder(null);
        }

        item.getTranslations().clear();
        for (NewsText t : request.translations()) {
            item.getTranslations().add(new NewsTranslation(
                    t.language(), t.title().trim(), blankToNull(t.summary()), t.content().trim()));
        }
    }

    private void reindex(News item) {
        if (elastic != null) elastic.update(item);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
