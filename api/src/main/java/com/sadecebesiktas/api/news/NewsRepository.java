package com.sadecebesiktas.api.news;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NewsRepository extends JpaRepository<News, Long> {

    Page<News> findByStatus(NewsStatus status, Pageable pageable);

    Page<News> findByStatusAndCategorySlug(NewsStatus status, String slug, Pageable pageable);

    // only published news can be pinned, unpublishing clears the pin
    List<News> findByPinOrderNotNullOrderByPinOrderAsc();

    Optional<News> findByIdAndStatus(Long id, NewsStatus status);

    boolean existsByCategoryId(Long categoryId);
}
