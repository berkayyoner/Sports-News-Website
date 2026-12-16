package com.sadecebesiktas.api.staff;

import java.util.Set;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// password is required for a new account, on edit leaving it out keeps the old one
public record StaffRequest(
        @NotBlank @Size(max = 100) String fullName,
        @NotBlank @Email @Size(max = 200) String email,
        @Size(min = 6, max = 100) String password,
        @NotNull Set<@NotNull Long> groupIds) {
}
