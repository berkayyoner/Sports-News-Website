package com.sportsnews.api.auth;

import com.sportsnews.api.user.UserResponse;

public record AuthResponse(String token, UserResponse user) {
}
