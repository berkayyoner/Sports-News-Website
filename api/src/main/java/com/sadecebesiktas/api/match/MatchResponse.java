package com.sadecebesiktas.api.match;

import java.time.LocalDateTime;

public record MatchResponse(Long id, TeamResponse homeTeam, TeamResponse awayTeam, LocalDateTime kickoff,
        String competition, String stadium) {

    static MatchResponse from(Match match) {
        return new MatchResponse(match.getId(), TeamResponse.from(match.getHomeTeam()),
                TeamResponse.from(match.getAwayTeam()), match.getKickoff(), match.getCompetition(),
                match.getStadium());
    }
}
