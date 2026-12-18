package com.siyahbeyaz.api.gallery;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.siyahbeyaz.api.common.NotFoundException;
import com.siyahbeyaz.api.common.PageResponse;
import com.siyahbeyaz.api.news.CategoryService;
import com.siyahbeyaz.api.news.Language;

@Service
public class AlbumService {

    private static final Sort NEWEST = Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"));

    private final AlbumRepository albums;
    private final CategoryService categories;

    public AlbumService(AlbumRepository albums, CategoryService categories) {
        this.albums = albums;
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public PageResponse<AlbumResponse> list(Language language, String category, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, 50), NEWEST);
        var result = category == null || category.isBlank()
                ? albums.findAll(pageable)
                : albums.findByCategorySlug(category, pageable);
        return PageResponse.of(result, a -> AlbumResponse.card(a, language));
    }

    @Transactional(readOnly = true)
    public AlbumResponse get(Long id, Language language) {
        return AlbumResponse.detail(find(id), language);
    }

    @Transactional
    public AlbumResponse create(AlbumRequest request) {
        Album album = new Album();
        apply(album, request);
        return AlbumResponse.detail(albums.save(album), Language.TR);
    }

    @Transactional
    public AlbumResponse update(Long id, AlbumRequest request) {
        Album album = find(id);
        apply(album, request);
        return AlbumResponse.detail(album, Language.TR);
    }

    @Transactional
    public void delete(Long id) {
        find(id).setDeleted(true);
    }

    private Album find(Long id) {
        return albums.findById(id).orElseThrow(() -> new NotFoundException("ALBUM_NOT_FOUND"));
    }

    private void apply(Album album, AlbumRequest request) {
        album.setTitle(request.title().trim());
        album.setCategory(categories.find(request.categoryId()));
        album.getPictures().clear();
        request.pictures().forEach(url -> album.getPictures().add(url.trim()));
    }
}
