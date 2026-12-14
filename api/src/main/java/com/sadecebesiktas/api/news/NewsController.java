package com.sadecebesiktas.api.news;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.sadecebesiktas.api.common.PageResponse;

@RestController
@RequestMapping("/api/news")
public class NewsController {

    private final NewsService news;

    public NewsController(NewsService news) {
        this.news = news;
    }

    @GetMapping
    public PageResponse<NewsSummary> list(
            @RequestParam(required = false) String lang,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return news.list(Language.of(lang), category, page, size);
    }

    @GetMapping("/{id}")
    public NewsDetail get(@PathVariable Long id, @RequestParam(required = false) String lang) {
        return news.get(id, Language.of(lang));
    }
}
