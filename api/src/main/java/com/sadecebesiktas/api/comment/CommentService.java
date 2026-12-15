package com.sadecebesiktas.api.comment;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sadecebesiktas.api.common.NotFoundException;
import com.sadecebesiktas.api.common.PageResponse;
import com.sadecebesiktas.api.news.NewsRepository;
import com.sadecebesiktas.api.news.NewsStatus;
import com.sadecebesiktas.api.user.User;
import com.sadecebesiktas.api.user.UserRepository;

@Service
public class CommentService {

    private static final int MAX_PAGE_SIZE = 50;

    private final CommentRepository comments;
    private final NewsRepository news;
    private final UserRepository users;

    public CommentService(CommentRepository comments, NewsRepository news, UserRepository users) {
        this.comments = comments;
        this.news = news;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public PageResponse<CommentResponse> list(Long newsId, int page, int size) {
        requirePublished(newsId);
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, MAX_PAGE_SIZE),
                Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id")));
        return PageResponse.of(comments.findByNewsIdAndAuthorDeletedFalse(newsId, pageable), CommentResponse::from);
    }

    @Transactional
    public CommentResponse add(Long newsId, Long userId, String text) {
        requirePublished(newsId);
        User author = users.findById(userId).orElseThrow(() -> new NotFoundException("USER_NOT_FOUND"));
        return CommentResponse.from(comments.save(new Comment(newsId, author, text.trim())));
    }

    // people can only delete what they wrote themselves
    @Transactional
    public void delete(Long newsId, Long id, Long userId) {
        Comment comment = comments.findByIdAndNewsId(id, newsId)
                .orElseThrow(() -> new NotFoundException("COMMENT_NOT_FOUND"));
        if (!comment.getAuthor().getId().equals(userId)) throw new AccessDeniedException("NOT_YOUR_COMMENT");
        comment.setDeleted(true);
    }

    private void requirePublished(Long newsId) {
        if (news.findByIdAndStatus(newsId, NewsStatus.PUBLISHED).isEmpty()) {
            throw new NotFoundException("NEWS_NOT_FOUND");
        }
    }
}
