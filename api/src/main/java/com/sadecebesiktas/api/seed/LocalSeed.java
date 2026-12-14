package com.sadecebesiktas.api.seed;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.sadecebesiktas.api.user.Role;
import com.sadecebesiktas.api.user.User;
import com.sadecebesiktas.api.user.UserRepository;

// sample data for the in-memory local database, never runs in production
@Component
@Profile("local")
public class LocalSeed implements ApplicationRunner {

    private final UserRepository users;
    private final PasswordEncoder encoder;

    @Value("${app.seed.editor-email}")
    private String editorEmail;

    @Value("${app.seed.editor-password}")
    private String editorPassword;

    public LocalSeed(UserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (users.existsByEmailIgnoreCase(editorEmail)) return;

        User editor = new User();
        editor.setFullName("Yerel Editör");
        editor.setEmail(editorEmail);
        editor.setPasswordHash(encoder.encode(editorPassword));
        editor.setRole(Role.PERSONNEL);
        users.save(editor);
    }
}
