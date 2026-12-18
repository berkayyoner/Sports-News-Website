package com.sportsnews.api.news;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.sportsnews.api.common.PageResponse;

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
            @RequestParam(required = false) Long writer,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return news.list(Language.of(lang), category, writer, sort, page, size);
    }

    @GetMapping("/pinned")
    public List<NewsSummary> pinned(@RequestParam(required = false) String lang) {
        return news.pinned(Language.of(lang));
    }

    @GetMapping("/latest")
    public List<NewsSummary> latest(
            @RequestParam(required = false) String lang,
            @RequestParam(defaultValue = "6") int limit) {
        return news.latest(Language.of(lang), limit);
    }

    @GetMapping("/search")
    public PageResponse<NewsSummary> search(
            @RequestParam String q,
            @RequestParam(required = false) String lang,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return news.search(q, Language.of(lang), page, size);
    }

    @GetMapping("/{id}")
    public NewsDetail get(@PathVariable Long id, @RequestParam(required = false) String lang) {
        return news.get(id, Language.of(lang));
    }
}
