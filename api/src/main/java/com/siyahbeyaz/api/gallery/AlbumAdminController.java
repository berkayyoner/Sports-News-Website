package com.siyahbeyaz.api.gallery;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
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

import com.siyahbeyaz.api.common.PageResponse;
import com.siyahbeyaz.api.news.Language;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/manage/albums")
public class AlbumAdminController {

    private final AlbumService albums;

    public AlbumAdminController(AlbumService albums) {
        this.albums = albums;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('ALBUMS_READ')")
    public PageResponse<AlbumResponse> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return albums.list(Language.TR, null, page, size);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ALBUMS_READ')")
    public AlbumResponse get(@PathVariable Long id) {
        return albums.get(id, Language.TR);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ALBUMS_ADD')")
    @ResponseStatus(HttpStatus.CREATED)
    public AlbumResponse create(@Valid @RequestBody AlbumRequest request) {
        return albums.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ALBUMS_EDIT')")
    public AlbumResponse update(@PathVariable Long id, @Valid @RequestBody AlbumRequest request) {
        return albums.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ALBUMS_DELETE')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        albums.delete(id);
    }
}
