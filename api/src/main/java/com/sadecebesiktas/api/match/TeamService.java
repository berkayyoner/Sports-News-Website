package com.sadecebesiktas.api.match;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sadecebesiktas.api.common.NotFoundException;

@Service
public class TeamService {

    private final TeamRepository teams;
    private final MatchRepository matches;

    public TeamService(TeamRepository teams, MatchRepository matches) {
        this.teams = teams;
        this.matches = matches;
    }

    @Transactional(readOnly = true)
    public List<TeamResponse> list() {
        return teams.findAllByOrderByNameAsc().stream().map(TeamResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public TeamResponse get(Long id) {
        return TeamResponse.from(find(id));
    }

    @Transactional
    public TeamResponse create(TeamRequest request) {
        String name = request.name().trim();
        if (teams.existsByNameIgnoreCase(name)) throw new IllegalArgumentException("TEAM_NAME_TAKEN");
        Team team = new Team();
        apply(team, name, request);
        return TeamResponse.from(teams.save(team));
    }

    @Transactional
    public TeamResponse update(Long id, TeamRequest request) {
        Team team = find(id);
        String name = request.name().trim();
        if (!team.getName().equalsIgnoreCase(name) && teams.existsByNameIgnoreCase(name)) {
            throw new IllegalArgumentException("TEAM_NAME_TAKEN");
        }
        apply(team, name, request);
        return TeamResponse.from(team);
    }

    @Transactional
    public void delete(Long id) {
        Team team = find(id);
        if (matches.existsByHomeTeamIdOrAwayTeamId(id, id)) throw new IllegalStateException("TEAM_IN_USE");
        team.setDeleted(true);
        // free the name so the team can be added again later
        team.setName(team.getName() + "~" + id);
    }

    Team find(Long id) {
        return teams.findById(id).orElseThrow(() -> new NotFoundException("TEAM_NOT_FOUND"));
    }

    private void apply(Team team, String name, TeamRequest request) {
        String logo = request.logoUrl() == null ? "" : request.logoUrl().trim();
        team.setName(name);
        team.setLogoUrl(logo.isEmpty() ? null : logo);
    }
}
