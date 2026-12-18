package com.siyahbeyaz.api.profile;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

// Profile photos are kept as plain files on disk and served by UploadConfig.
@Component
public class PhotoStorage {

    static final long MAX_BYTES = 2 * 1024 * 1024;
    // news and gallery pictures are usually bigger than avatars
    static final long MAX_IMAGE_BYTES = 6 * 1024 * 1024;

    private final Path root;
    private final Path folder;

    public PhotoStorage(@Value("${app.uploads.dir}") String uploadsDir) {
        this.root = Path.of(uploadsDir).toAbsolutePath().normalize();
        this.folder = root.resolve("profiles");
    }

    public Path root() {
        return root;
    }

    public Path folder() {
        return folder;
    }

    // Saves the file and returns its new name. Only JPEG, PNG and WebP are accepted,
    // checked by the first bytes of the file, not by what the browser claims.
    public String save(Long userId, MultipartFile file) {
        return store(folder, "user-" + userId, MAX_BYTES, file);
    }

    // news, gallery and writer pictures uploaded from the staff panel; returns the public address
    public String saveImage(MultipartFile file) {
        String name = store(root.resolve("images"), "img", MAX_IMAGE_BYTES, file);
        return "/api/uploads/images/" + name;
    }

    private String store(Path target, String prefix, long maxBytes, MultipartFile file) {
        if (file.isEmpty()) throw new IllegalArgumentException("FILE_EMPTY");
        if (file.getSize() > maxBytes) throw new IllegalArgumentException("FILE_TOO_LARGE");

        try {
            byte[] head = new byte[12];
            int read;
            try (InputStream in = file.getInputStream()) {
                read = in.readNBytes(head, 0, head.length);
            }
            String extension = extension(head, read);
            if (extension == null) throw new IllegalArgumentException("UNSUPPORTED_FILE_TYPE");

            Files.createDirectories(target);
            String name = prefix + "-" + UUID.randomUUID().toString().substring(0, 8) + "." + extension;
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, target.resolve(name), StandardCopyOption.REPLACE_EXISTING);
            }
            return name;
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    public void delete(String name) {
        if (name == null) return;
        try {
            Files.deleteIfExists(folder.resolve(name));
        } catch (IOException e) {
            // a leftover file is harmless, the user already points to the new one
        }
    }

    private static String extension(byte[] b, int length) {
        if (length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) return "jpg";
        if (length >= 4 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') return "png";
        if (length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') return "webp";
        return null;
    }
}
