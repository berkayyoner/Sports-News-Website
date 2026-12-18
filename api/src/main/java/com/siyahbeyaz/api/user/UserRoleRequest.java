package com.siyahbeyaz.api.user;

import jakarta.validation.constraints.NotNull;

public record UserRoleRequest(@NotNull Role role) {
}
