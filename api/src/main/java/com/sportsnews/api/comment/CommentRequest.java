package com.sportsnews.api.comment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CommentRequest(@NotBlank @Size(max = Comment.MAX_LENGTH) String text) {
}
