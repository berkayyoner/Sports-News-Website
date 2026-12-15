package com.sadecebesiktas.api.comment;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.sadecebesiktas.api.common.PageResponse;

import jakarta.validation.Valid;

// reading is public, writing and deleting need a signed-in user (see SecurityConfig)
@RestController
@RequestMapping("/api/news/{newsId}/comments")
public class CommentController {

    private final CommentService comments;

    public CommentController(CommentService comments) {
        this.comments = comments;
    }

    @GetMapping
    public PageResponse<CommentResponse> list(
            @PathVariable Long newsId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return comments.list(newsId, page, size);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CommentResponse add(@PathVariable Long newsId, Authentication auth, @Valid @RequestBody CommentRequest request) {
        return comments.add(newsId, Long.valueOf(auth.getName()), request.text());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long newsId, @PathVariable Long id, Authentication auth) {
        comments.delete(newsId, id, Long.valueOf(auth.getName()));
    }
}
