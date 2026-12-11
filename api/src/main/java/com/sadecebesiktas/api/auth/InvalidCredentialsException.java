package com.sadecebesiktas.api.auth;

public class InvalidCredentialsException extends RuntimeException {

    public InvalidCredentialsException() {
        super("INVALID_CREDENTIALS");
    }
}
