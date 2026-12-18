package com.siyahbeyaz.api.seed;

import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.siyahbeyaz.api.staff.Permission;
import com.siyahbeyaz.api.staff.PermissionGroup;
import com.siyahbeyaz.api.staff.PermissionGroupRepository;
import com.siyahbeyaz.api.user.Role;
import com.siyahbeyaz.api.user.User;
import com.siyahbeyaz.api.user.UserRepository;

// A limited staff account for trying out permissions on a local machine, never runs in production.
@Component
@Profile("local")
public class LocalSeed implements ApplicationRunner {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final PermissionGroupRepository groups;

    @Value("${app.seed.editor-email}")
    private String editorEmail;

    @Value("${app.seed.editor-password}")
    private String editorPassword;

    public LocalSeed(UserRepository users, PasswordEncoder encoder, PermissionGroupRepository groups) {
        this.users = users;
        this.encoder = encoder;
        this.groups = groups;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (users.findByEmailIgnoreCase(editorEmail).isPresent()) return;

        PermissionGroup editors = new PermissionGroup();
        editors.setName("Editörler");
        editors.setPermissions(Set.of(
                Permission.NEWS_READ, Permission.NEWS_ADD, Permission.NEWS_EDIT, Permission.NEWS_DELETE,
                Permission.CATEGORIES_READ));
        groups.save(editors);

        User editor = new User();
        editor.setFullName("Yerel Editör");
        editor.setEmail(editorEmail);
        editor.setPasswordHash(encoder.encode(editorPassword));
        editor.setRole(Role.PERSONNEL);
        editor.getGroups().add(editors);
        users.save(editor);
    }
}
