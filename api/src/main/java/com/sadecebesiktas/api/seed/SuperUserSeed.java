package com.sadecebesiktas.api.seed;

import com.sadecebesiktas.api.user.Role;
import com.sadecebesiktas.api.user.User;
import com.sadecebesiktas.api.user.UserRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

// The staff panel has no sign-up, so the first account has to come from the settings.
@Component
public class SuperUserSeed implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(SuperUserSeed.class);

    private final UserRepository users;
    private final PasswordEncoder encoder;

    @Value("${app.super-user.email}")
    private String email;

    @Value("${app.super-user.password}")
    private String password;

    public SuperUserSeed(UserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (users.existsBySuperUserTrue()) return;
        if (email.isBlank() || password.isBlank()) {
            log.warn("There is no super user and app.super-user is empty, nobody can manage staff accounts");
            return;
        }
        // never promote an account somebody else may have signed up with
        if (users.existsByEmailIgnoreCase(email.trim())) {
            log.warn("Super user not created, its email already belongs to another account");
            return;
        }

        User user = new User();
        user.setFullName("Süper Kullanıcı");
        user.setEmail(email.trim().toLowerCase());
        user.setPasswordHash(encoder.encode(password));
        user.setRole(Role.PERSONNEL);
        user.setSuperUser(true);
        users.save(user);
    }
}
