package com.sadecebesiktas.api.match;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MatchRepository extends JpaRepository<Match, Long> {

    List<Match> findByKickoffBetweenOrderByKickoffAsc(LocalDateTime from, LocalDateTime to);

    Optional<Match> findFirstByKickoffAfterOrderByKickoffAsc(LocalDateTime after);

    Page<Match> findByKickoffGreaterThanEqualOrderByKickoffAsc(LocalDateTime from, Pageable pageable);

    Page<Match> findByKickoffBeforeOrderByKickoffDesc(LocalDateTime before, Pageable pageable);

    boolean existsByHomeTeamIdOrAwayTeamId(Long homeTeamId, Long awayTeamId);
}
