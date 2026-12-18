package com.sadecebesiktas.api.match;

import java.time.YearMonth;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/matches")
public class MatchController {

    private final MatchService matches;

    public MatchController(MatchService matches) {
        this.matches = matches;
    }

    // all matches of a month for the calendar, e.g. ?month=2026-12
    @GetMapping
    public List<MatchResponse> month(@RequestParam(required = false) YearMonth month) {
        return matches.month(month != null ? month : YearMonth.now(MatchService.ZONE));
    }

    // the match being played now or the closest one ahead, 204 when nothing is planned
    @GetMapping("/next")
    public ResponseEntity<MatchResponse> next() {
        return matches.next()
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }
}
