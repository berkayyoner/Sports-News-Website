package com.sadecebesiktas.api.match;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.sadecebesiktas.api.common.PageResponse;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/manage/matches")
public class MatchAdminController {

    private final MatchService matches;

    public MatchAdminController(MatchService matches) {
        this.matches = matches;
    }

    // upcoming matches from the closest one, or ?past=true for played ones from the latest
    @GetMapping
    @PreAuthorize("hasAuthority('MATCHES_READ')")
    public PageResponse<MatchResponse> list(
            @RequestParam(defaultValue = "false") boolean past,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return matches.list(past, page, size);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('MATCHES_READ')")
    public MatchResponse get(@PathVariable Long id) {
        return matches.get(id);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('MATCHES_ADD')")
    @ResponseStatus(HttpStatus.CREATED)
    public MatchResponse create(@Valid @RequestBody MatchRequest request) {
        return matches.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('MATCHES_EDIT')")
    public MatchResponse update(@PathVariable Long id, @Valid @RequestBody MatchRequest request) {
        return matches.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('MATCHES_DELETE')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        matches.delete(id);
    }
}
