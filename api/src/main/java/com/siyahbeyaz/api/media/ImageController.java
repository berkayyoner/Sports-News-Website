package com.siyahbeyaz.api.media;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.siyahbeyaz.api.profile.PhotoStorage;

// Picture upload for the staff panel. Whoever may add or edit news, writers, teams or albums may upload.
@RestController
@RequestMapping("/api/manage/images")
public class ImageController {

    private final PhotoStorage photos;

    public ImageController(PhotoStorage photos) {
        this.photos = photos;
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('NEWS_ADD', 'NEWS_EDIT', 'WRITERS_ADD', 'WRITERS_EDIT', 'TEAMS_ADD', 'TEAMS_EDIT', 'ALBUMS_ADD', 'ALBUMS_EDIT')")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> upload(@RequestParam("file") MultipartFile file) {
        return Map.of("url", photos.saveImage(file));
    }
}
