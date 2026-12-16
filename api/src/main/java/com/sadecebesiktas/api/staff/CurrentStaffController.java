package com.sadecebesiktas.api.staff;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/manage/me")
public class CurrentStaffController {

    private final StaffService staff;

    public CurrentStaffController(StaffService staff) {
        this.staff = staff;
    }

    @GetMapping
    @PreAuthorize("hasRole('PERSONNEL')")
    public CurrentStaff me(Authentication auth) {
        return staff.current(Long.valueOf(auth.getName()));
    }
}
