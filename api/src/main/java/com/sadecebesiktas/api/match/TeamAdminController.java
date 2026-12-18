package com.sadecebesiktas.api.match;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/manage/teams")
public class TeamAdminController {

    private final TeamService teams;

    public TeamAdminController(TeamService teams) {
        this.teams = teams;
    }

    // the match form picks teams from this list too
    @GetMapping
    @PreAuthorize("hasAnyAuthority('TEAMS_READ', 'MATCHES_READ')")
    public List<TeamResponse> list() {
        return teams.list();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('TEAMS_READ')")
    public TeamResponse get(@PathVariable Long id) {
        return teams.get(id);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('TEAMS_ADD')")
    @ResponseStatus(HttpStatus.CREATED)
    public TeamResponse create(@Valid @RequestBody TeamRequest request) {
        return teams.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('TEAMS_EDIT')")
    public TeamResponse update(@PathVariable Long id, @Valid @RequestBody TeamRequest request) {
        return teams.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('TEAMS_DELETE')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        teams.delete(id);
    }
}
