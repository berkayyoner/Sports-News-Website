package com.siyahbeyaz.api.auth;

import com.siyahbeyaz.api.user.UserResponse;

public record AuthResponse(String token, UserResponse user) {
}
