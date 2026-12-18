package com.siyahbeyaz.api.gallery;

import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AlbumRequest(
        @NotBlank @Size(max = 120) String title,
        @NotNull Long categoryId,
        @NotNull @Size(max = 40) List<@NotBlank @Size(max = 500) String> pictures) {
}
