package com.sadecebesiktas.api.user;

import java.util.List;

import com.sadecebesiktas.api.common.NotFoundException;
import com.sadecebesiktas.api.common.PageResponse;
import com.sadecebesiktas.api.common.SearchText;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserAdminService {

    private static final int MAX_PAGE_SIZE = 100;
    private static final List<Role> PUBLIC_ROLES = List.of(Role.USER, Role.VIP);

    private final UserRepository users;

    public UserAdminService(UserRepository users) {
        this.users = users;
    }

    @Transactional(readOnly = true)
    public PageResponse<UserRow> list(String q, int page, int size) {
        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, MAX_PAGE_SIZE));
        return PageResponse.of(users.search(PUBLIC_ROLES, SearchText.normalize(q), pageable), UserRow::from);
    }

    @Transactional
    public UserRow changeRole(Long id, Role role) {
        // staff accounts are created separately, a user cannot be turned into one
        if (!PUBLIC_ROLES.contains(role)) throw new IllegalArgumentException("INVALID_ROLE");
        User user = find(id);
        user.setRole(role);
        return UserRow.from(user);
    }

    @Transactional
    public void delete(Long id) {
        find(id).close();
    }

    private User find(Long id) {
        return users.findById(id)
                .filter(u -> PUBLIC_ROLES.contains(u.getRole()))
                .orElseThrow(() -> new NotFoundException("USER_NOT_FOUND"));
    }
}
