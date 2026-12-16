package com.sadecebesiktas.api.staff;

import java.util.List;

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
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/manage/groups")
public class GroupController {

    private final GroupService groups;

    public GroupController(GroupService groups) {
        this.groups = groups;
    }

    // the staff account form needs the list too
    @GetMapping
    @PreAuthorize("hasAnyAuthority('GROUPS_READ', 'STAFF_READ')")
    public List<GroupResponse> list() {
        return groups.list();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('GROUPS_READ')")
    public GroupResponse get(@PathVariable Long id) {
        return groups.get(id);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('GROUPS_ADD')")
    @ResponseStatus(HttpStatus.CREATED)
    public GroupResponse create(Authentication auth, @Valid @RequestBody GroupRequest request) {
        return groups.create(Long.valueOf(auth.getName()), request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('GROUPS_EDIT')")
    public GroupResponse update(Authentication auth, @PathVariable Long id, @Valid @RequestBody GroupRequest request) {
        return groups.update(Long.valueOf(auth.getName()), id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('GROUPS_DELETE')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication auth, @PathVariable Long id) {
        groups.delete(Long.valueOf(auth.getName()), id);
    }
}
