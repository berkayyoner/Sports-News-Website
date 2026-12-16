package com.sadecebesiktas.api.staff;

import java.util.Set;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record GroupRequest(
        @NotBlank @Size(max = 60) String name,
        @NotNull Set<@NotNull Permission> permissions) {
}
