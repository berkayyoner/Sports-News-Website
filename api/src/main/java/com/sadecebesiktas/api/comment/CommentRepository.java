package com.sadecebesiktas.api.comment;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommentRepository extends JpaRepository<Comment, Long> {

    // comments of closed accounts are left out
    @EntityGraph(attributePaths = "author")
    Page<Comment> findByNewsIdAndAuthorDeletedFalse(Long newsId, Pageable pageable);

    Optional<Comment> findByIdAndNewsId(Long id, Long newsId);
}
