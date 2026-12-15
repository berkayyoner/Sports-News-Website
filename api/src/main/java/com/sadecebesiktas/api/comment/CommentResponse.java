package com.sadecebesiktas.api.comment;

import java.time.Instant;

import com.sadecebesiktas.api.user.User;

public record CommentResponse(Long id, String text, Author author, Instant createdAt) {

    public record Author(Long id, String fullName, String photoUrl) {
    }

    static CommentResponse from(Comment comment) {
        User author = comment.getAuthor();
        return new CommentResponse(
                comment.getId(),
                comment.getText(),
                new Author(author.getId(), author.getFullName(), author.getPhotoUrl()),
                comment.getCreatedAt());
    }
}
