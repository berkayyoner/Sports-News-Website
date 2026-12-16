package com.sadecebesiktas.api.auth;

import java.util.ArrayList;
import java.util.List;

import com.sadecebesiktas.api.user.User;
import com.sadecebesiktas.api.user.UserRepository;

import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.InvalidBearerTokenException;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

// Reads role and permissions from the database on every request, not from the token.
// A removed permission or a closed account takes effect right away.
@Component
public class AccountAuthentication {

    private final UserRepository users;

    public AccountAuthentication(UserRepository users) {
        this.users = users;
    }

    @Transactional(readOnly = true)
    public AbstractAuthenticationToken fromToken(Jwt jwt) {
        User user = users.findById(Long.valueOf(jwt.getSubject()))
                .orElseThrow(() -> new InvalidBearerTokenException("Account not found"));

        List<GrantedAuthority> authorities = new ArrayList<>();
        authorities.add(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()));
        user.getPermissions().forEach(p -> authorities.add(new SimpleGrantedAuthority(p.name())));
        return new JwtAuthenticationToken(jwt, authorities);
    }
}
