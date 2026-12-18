package com.siyahbeyaz.api.writer;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record WriterRequest(
        @NotBlank @Size(max = 100) String name,
        @Size(max = 500) String bio,
        @Size(max = 500) String photoUrl) {
}
