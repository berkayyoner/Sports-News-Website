package com.sadecebesiktas.api.auth;

import com.sadecebesiktas.api.user.UserResponse;

public record AuthResponse(String token, UserResponse user) {
}
