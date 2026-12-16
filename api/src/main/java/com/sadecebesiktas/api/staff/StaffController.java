package com.sadecebesiktas.api.staff;

import com.sadecebesiktas.api.common.PageResponse;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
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

@RestController
@RequestMapping("/api/manage/staff")
public class StaffController {

    private final StaffService staff;

    public StaffController(StaffService staff) {
        this.staff = staff;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('STAFF_READ')")
    public PageResponse<StaffResponse> list(
            @RequestParam(defaultValue = "") String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "40") int size) {
        return staff.list(q, page, size);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('STAFF_READ')")
    public StaffResponse get(@PathVariable Long id) {
        return staff.get(id);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('STAFF_ADD')")
    @ResponseStatus(HttpStatus.CREATED)
    public StaffResponse create(Authentication auth, @Valid @RequestBody StaffRequest request) {
        return staff.create(Long.valueOf(auth.getName()), request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('STAFF_EDIT')")
    public StaffResponse update(Authentication auth, @PathVariable Long id, @Valid @RequestBody StaffRequest request) {
        return staff.update(Long.valueOf(auth.getName()), id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('STAFF_DELETE')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication auth, @PathVariable Long id) {
        staff.delete(Long.valueOf(auth.getName()), id);
    }
}
