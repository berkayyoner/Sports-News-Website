package com.sadecebesiktas.api.news;

import java.util.Locale;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

// languages that news and categories are written in; Turkish is the fallback
public enum Language {
    TR,
    EN;

    @JsonValue
    public String code() {
        return name().toLowerCase(Locale.ROOT);
    }

    @JsonCreator
    public static Language of(String code) {
        if (code == null || code.isBlank()) return TR;
        try {
            return valueOf(code.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("UNSUPPORTED_LANGUAGE");
        }
    }
}
