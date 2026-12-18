package com.siyahbeyaz.api.gallery;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.siyahbeyaz.api.common.PageResponse;
import com.siyahbeyaz.api.news.Language;

@RestController
@RequestMapping("/api/albums")
public class AlbumController {

    private final AlbumService albums;

    public AlbumController(AlbumService albums) {
        this.albums = albums;
    }

    @GetMapping
    public PageResponse<AlbumResponse> list(
            @RequestParam(required = false) String lang,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return albums.list(Language.of(lang), category, page, size);
    }

    @GetMapping("/{id}")
    public AlbumResponse get(@PathVariable Long id, @RequestParam(required = false) String lang) {
        return albums.get(id, Language.of(lang));
    }
}
