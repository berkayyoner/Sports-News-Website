package com.siyahbeyaz.api.news;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NewsRepository extends JpaRepository<News, Long> {

    Page<News> findByStatus(NewsStatus status, Pageable pageable);

    Page<News> findByStatusAndCategorySlug(NewsStatus status, String slug, Pageable pageable);

    // only published news can be pinned, unpublishing clears the pin
    List<News> findByPinOrderNotNullOrderByPinOrderAsc();

    Optional<News> findByIdAndStatus(Long id, NewsStatus status);

    Page<News> findByStatusAndWriterId(NewsStatus status, Long writerId, Pageable pageable);

    boolean existsByCategoryId(Long categoryId);

    boolean existsByWriterId(Long writerId);

    // pattern is already folded by SearchText, so this is accent and case insensitive
    @Query("""
            select n from News n
            where n.status = :status
              and n.id in (select m.id from News m join m.translations t where t.searchText like :pattern)
            """)
    Page<News> search(@Param("status") NewsStatus status, @Param("pattern") String pattern, Pageable pageable);

    List<News> findByStatus(NewsStatus status);
}
