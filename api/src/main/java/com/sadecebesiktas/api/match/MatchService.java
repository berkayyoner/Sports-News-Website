package com.sadecebesiktas.api.match;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sadecebesiktas.api.common.NotFoundException;
import com.sadecebesiktas.api.common.PageResponse;

@Service
public class MatchService {

    static final ZoneId ZONE = ZoneId.of("Europe/Istanbul");

    // a match stays "next" on the homepage until it is surely over
    private static final Duration MATCH_LENGTH = Duration.ofHours(2);

    private final MatchRepository matches;
    private final TeamService teams;

    public MatchService(MatchRepository matches, TeamService teams) {
        this.matches = matches;
        this.teams = teams;
    }

    @Transactional(readOnly = true)
    public List<MatchResponse> month(YearMonth month) {
        LocalDateTime from = month.atDay(1).atStartOfDay();
        LocalDateTime to = month.plusMonths(1).atDay(1).atStartOfDay().minusNanos(1);
        return matches.findByKickoffBetweenOrderByKickoffAsc(from, to).stream().map(MatchResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public Optional<MatchResponse> next() {
        return matches.findFirstByKickoffAfterOrderByKickoffAsc(now().minus(MATCH_LENGTH)).map(MatchResponse::from);
    }

    @Transactional(readOnly = true)
    public PageResponse<MatchResponse> list(boolean past, int page, int size) {
        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, 100));
        LocalDateTime now = now();
        var result = past
                ? matches.findByKickoffBeforeOrderByKickoffDesc(now, pageable)
                : matches.findByKickoffGreaterThanEqualOrderByKickoffAsc(now, pageable);
        return PageResponse.of(result, MatchResponse::from);
    }

    @Transactional(readOnly = true)
    public MatchResponse get(Long id) {
        return MatchResponse.from(find(id));
    }

    @Transactional
    public MatchResponse create(MatchRequest request) {
        Match match = new Match();
        apply(match, request);
        return MatchResponse.from(matches.save(match));
    }

    @Transactional
    public MatchResponse update(Long id, MatchRequest request) {
        Match match = find(id);
        apply(match, request);
        return MatchResponse.from(match);
    }

    @Transactional
    public void delete(Long id) {
        find(id).setDeleted(true);
    }

    private Match find(Long id) {
        return matches.findById(id).orElseThrow(() -> new NotFoundException("MATCH_NOT_FOUND"));
    }

    private void apply(Match match, MatchRequest request) {
        if (request.homeTeamId().equals(request.awayTeamId())) throw new IllegalArgumentException("SAME_TEAMS");
        match.setHomeTeam(teams.find(request.homeTeamId()));
        match.setAwayTeam(teams.find(request.awayTeamId()));
        match.setKickoff(request.kickoff().withSecond(0).withNano(0));
        match.setCompetition(request.competition().trim());
        String stadium = request.stadium() == null ? "" : request.stadium().trim();
        match.setStadium(stadium.isEmpty() ? null : stadium);
    }

    private static LocalDateTime now() {
        return LocalDateTime.now(ZONE);
    }
}
