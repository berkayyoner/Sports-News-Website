package com.sadecebesiktas.api.news;

import java.time.Instant;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sadecebesiktas.api.common.NotFoundException;
import com.sadecebesiktas.api.common.PageResponse;

// write side used by the staff panel, sees drafts too
@Service
public class NewsAdminService {

    private final NewsRepository news;
    private final CategoryService categories;

    public NewsAdminService(NewsRepository news, CategoryService categories) {
        this.news = news;
        this.categories = categories;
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
    public NewsForm create(NewsRequest request, Long authorId) {
        News item = new News();
        item.setAuthorId(authorId);
        apply(item, request);
        return NewsForm.from(news.save(item));
    }

    @Transactional
    public NewsForm update(Long id, NewsRequest request) {
        News item = find(id);
        apply(item, request);
        // flush now so updatedAt in the response is the new one
        return NewsForm.from(news.saveAndFlush(item));
    }

    @Transactional
    public void delete(Long id) {
        find(id).setDeleted(true);
    }

    News find(Long id) {
        return news.findById(id).orElseThrow(() -> new NotFoundException("NEWS_NOT_FOUND"));
    }

    private void apply(News item, NewsRequest request) {
        Translations.check(request.translations(), NewsText::language);

        item.setCategory(categories.find(request.categoryId()));
        item.setImageUrl(blankToNull(request.imageUrl()));
        item.setStatus(request.status());
        if (item.isPublished() && item.getPublishedAt() == null) {
            item.setPublishedAt(Instant.now());
        }

        item.getTranslations().clear();
        for (NewsText t : request.translations()) {
            item.getTranslations().add(new NewsTranslation(
                    t.language(), t.title().trim(), blankToNull(t.summary()), t.content().trim()));
        }
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
