package com.sportsnews.api.gallery;

import java.time.Instant;
import java.util.List;

import com.sportsnews.api.news.CategoryResponse;
import com.sportsnews.api.news.Language;

// one record for the list (pictures only used for the cover) and the detail page
public record AlbumResponse(
        Long id,
        String title,
        CategoryResponse category,
        String coverUrl,
        int pictureCount,
        List<String> pictures,
        Instant createdAt) {

    static AlbumResponse card(Album album, Language language) {
        return of(album, language, List.of());
    }

    static AlbumResponse detail(Album album, Language language) {
        return of(album, language, List.copyOf(album.getPictures()));
    }

    private static AlbumResponse of(Album album, Language language, List<String> pictures) {
        List<String> all = album.getPictures();
        return new AlbumResponse(
                album.getId(),
                album.getTitle(),
                CategoryResponse.from(album.getCategory(), language),
                all.isEmpty() ? null : all.get(0),
                all.size(),
                pictures,
                album.getCreatedAt());
    }
}
