package com.sadecebesiktas.api.staff;

import java.util.Collection;
import java.util.List;

import com.sadecebesiktas.api.common.NotFoundException;
import com.sadecebesiktas.api.common.PageResponse;
import com.sadecebesiktas.api.common.SearchText;
import com.sadecebesiktas.api.user.Role;
import com.sadecebesiktas.api.user.User;
import com.sadecebesiktas.api.user.UserRepository;

import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StaffService {

    private static final int MAX_PAGE_SIZE = 100;

    private final UserRepository users;
    private final PermissionGroupRepository groups;
    private final PasswordEncoder encoder;

    public StaffService(UserRepository users, PermissionGroupRepository groups, PasswordEncoder encoder) {
        this.users = users;
        this.groups = groups;
        this.encoder = encoder;
    }

    @Transactional(readOnly = true)
    public CurrentStaff current(Long id) {
        return CurrentStaff.from(find(id));
    }

    @Transactional(readOnly = true)
    public PageResponse<StaffResponse> list(String q, int page, int size) {
        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, MAX_PAGE_SIZE));
        return PageResponse.of(users.search(List.of(Role.PERSONNEL), SearchText.normalize(q), pageable), StaffResponse::from);
    }

    @Transactional(readOnly = true)
    public StaffResponse get(Long id) {
        return StaffResponse.from(find(id));
    }

    @Transactional
    public StaffResponse create(Long actorId, StaffRequest request) {
        if (request.password() == null) throw new IllegalArgumentException("PASSWORD_REQUIRED");
        User user = new User();
        user.setRole(Role.PERSONNEL);
        apply(actorId, user, request);
        return StaffResponse.from(users.save(user));
    }

    @Transactional
    public StaffResponse update(Long actorId, Long id, StaffRequest request) {
        User user = find(id);
        requireCanManage(actorId, user);
        apply(actorId, user, request);
        return StaffResponse.from(users.saveAndFlush(user));
    }

    @Transactional
    public void delete(Long actorId, Long id) {
        if (actorId.equals(id)) throw new IllegalArgumentException("CANNOT_DELETE_SELF");
        User user = find(id);
        requireCanManage(actorId, user);
        user.close();
    }

    // Staff can only give or take permissions they have themselves,
    // otherwise anyone who can edit groups could give themselves everything.
    void requireOwn(Long actorId, Collection<Permission> permissions) {
        if (!find(actorId).getPermissions().containsAll(permissions)) {
            throw new AccessDeniedException("NOT_YOUR_PERMISSION");
        }
    }

    private void requireCanManage(Long actorId, User target) {
        if (target.isSuperUser() && !find(actorId).isSuperUser()) throw new AccessDeniedException("SUPER_USER");
        requireOwn(actorId, target.getPermissions());
    }

    private void apply(Long actorId, User user, StaffRequest request) {
        String email = request.email().trim().toLowerCase();
        if (!email.equals(user.getEmail()) && users.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("EMAIL_TAKEN");
        }
        List<PermissionGroup> chosen = groups.findAllById(request.groupIds());
        if (chosen.size() != request.groupIds().size()) throw new NotFoundException("GROUP_NOT_FOUND");
        chosen.forEach(g -> requireOwn(actorId, g.getPermissions()));

        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        if (request.password() != null) user.setPasswordHash(encoder.encode(request.password()));
        user.getGroups().clear();
        user.getGroups().addAll(chosen);
    }

    private User find(Long id) {
        return users.findById(id)
                .filter(u -> u.getRole() == Role.PERSONNEL)
                .orElseThrow(() -> new NotFoundException("STAFF_NOT_FOUND"));
    }
}
