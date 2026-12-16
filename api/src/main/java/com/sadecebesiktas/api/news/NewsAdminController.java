package com.sadecebesiktas.api.news;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.sadecebesiktas.api.common.PageResponse;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/manage/news")
public class NewsAdminController {

    private final NewsAdminService news;

    public NewsAdminController(NewsAdminService news) {
        this.news = news;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('NEWS_READ')")
    public PageResponse<NewsRow> list(
            @RequestParam(required = false) NewsStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return news.list(status, page, size);
    }

    @GetMapping("/pinned")
    @PreAuthorize("hasAuthority('NEWS_READ')")
    public List<NewsRow> pinned() {
        return news.pinned();
    }

    @PutMapping("/pinned")
    @PreAuthorize("hasAuthority('NEWS_EDIT')")
    public List<NewsRow> setPinned(@Valid @RequestBody PinnedRequest request) {
        return news.setPinned(request.ids());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('NEWS_READ')")
    public NewsForm get(@PathVariable Long id) {
        return news.get(id);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('NEWS_ADD')")
    @ResponseStatus(HttpStatus.CREATED)
    public NewsForm create(Authentication auth, @Valid @RequestBody NewsRequest request) {
        return news.create(request, Long.valueOf(auth.getName()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('NEWS_EDIT')")
    public NewsForm update(@PathVariable Long id, @Valid @RequestBody NewsRequest request) {
        return news.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('NEWS_DELETE')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        news.delete(id);
    }
}
