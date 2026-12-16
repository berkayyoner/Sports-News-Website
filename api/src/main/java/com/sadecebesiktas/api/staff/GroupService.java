package com.sadecebesiktas.api.staff;

import java.util.List;

import com.sadecebesiktas.api.common.NotFoundException;
import com.sadecebesiktas.api.user.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GroupService {

    private final PermissionGroupRepository groups;
    private final UserRepository users;
    private final StaffService staff;

    public GroupService(PermissionGroupRepository groups, UserRepository users, StaffService staff) {
        this.groups = groups;
        this.users = users;
        this.staff = staff;
    }

    @Transactional(readOnly = true)
    public List<GroupResponse> list() {
        return groups.findAllByOrderByNameAsc().stream().map(GroupResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public GroupResponse get(Long id) {
        return GroupResponse.from(find(id));
    }

    @Transactional
    public GroupResponse create(Long actorId, GroupRequest request) {
        staff.requireOwn(actorId, request.permissions());
        String name = request.name().trim();
        if (groups.existsByNameIgnoreCase(name)) throw new IllegalArgumentException("GROUP_NAME_TAKEN");

        PermissionGroup group = new PermissionGroup();
        group.setName(name);
        group.setPermissions(request.permissions());
        return GroupResponse.from(groups.save(group));
    }

    @Transactional
    public GroupResponse update(Long actorId, Long id, GroupRequest request) {
        PermissionGroup group = find(id);
        staff.requireOwn(actorId, group.getPermissions());
        staff.requireOwn(actorId, request.permissions());

        String name = request.name().trim();
        if (!group.getName().equalsIgnoreCase(name) && groups.existsByNameIgnoreCase(name)) {
            throw new IllegalArgumentException("GROUP_NAME_TAKEN");
        }
        group.setName(name);
        group.setPermissions(request.permissions());
        return GroupResponse.from(group);
    }

    @Transactional
    public void delete(Long actorId, Long id) {
        PermissionGroup group = find(id);
        staff.requireOwn(actorId, group.getPermissions());
        if (users.existsByGroupsId(id)) throw new IllegalStateException("GROUP_IN_USE");
        group.setDeleted(true);
        // free the name so a new group can use it again
        group.setName(group.getName() + "~" + id);
    }

    private PermissionGroup find(Long id) {
        return groups.findById(id).orElseThrow(() -> new NotFoundException("GROUP_NOT_FOUND"));
    }
}
