package com.sadecebesiktas.api.match;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MatchRequest(
        @NotNull Long homeTeamId,
        @NotNull Long awayTeamId,
        @NotNull LocalDateTime kickoff,
        @NotBlank @Size(max = 100) String competition,
        @Size(max = 100) String stadium) {
}
