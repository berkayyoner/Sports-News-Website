package com.sadecebesiktas.api.match;

public record TeamResponse(Long id, String name, String logoUrl) {

    static TeamResponse from(Team team) {
        return new TeamResponse(team.getId(), team.getName(), team.getLogoUrl());
    }
}
