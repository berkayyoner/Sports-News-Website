package com.sadecebesiktas.api.staff;

import java.util.List;

public record GroupResponse(Long id, String name, List<Permission> permissions) {

    static GroupResponse from(PermissionGroup group) {
        return new GroupResponse(group.getId(), group.getName(), group.getPermissions().stream().sorted().toList());
    }
}
