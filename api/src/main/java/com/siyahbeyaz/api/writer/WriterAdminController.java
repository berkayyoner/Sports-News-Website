package com.siyahbeyaz.api.writer;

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

import com.siyahbeyaz.api.common.PageResponse;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/manage/writers")
public class WriterAdminController {

    private final WriterService writers;

    public WriterAdminController(WriterService writers) {
        this.writers = writers;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('WRITERS_READ')")
    public PageResponse<WriterResponse> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return writers.page(page, size);
    }

    // the news form needs the whole list for its select box
    @GetMapping("/all")
    @PreAuthorize("hasAnyAuthority('WRITERS_READ', 'NEWS_ADD', 'NEWS_EDIT')")
    public java.util.List<WriterResponse> all() {
        return writers.list();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('WRITERS_READ')")
    public WriterResponse get(@PathVariable Long id) {
        return writers.get(id);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('WRITERS_ADD')")
    @ResponseStatus(HttpStatus.CREATED)
    public WriterResponse create(@Valid @RequestBody WriterRequest request) {
        return writers.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('WRITERS_EDIT')")
    public WriterResponse update(@PathVariable Long id, @Valid @RequestBody WriterRequest request) {
        return writers.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('WRITERS_DELETE')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        writers.delete(id);
    }
}
