package com.sadecebesiktas.api.common;

import java.text.Normalizer;
import java.util.Locale;

// folds text so "BEŞİKTAŞ", "Beşiktaş" and "besiktas" all look the same to search
public final class SearchText {

    private static final Locale TURKISH = Locale.forLanguageTag("tr");

    private SearchText() {
    }

    public static String normalize(String text) {
        if (text == null) return "";
        String plain = text.replaceAll("<[^>]*>", " ")      // content may hold html later
                .toLowerCase(TURKISH)
                .replace('ı', 'i');
        return Normalizer.normalize(plain, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")                     // drop accents: ç -> c, ş -> s, ü -> u
                .replaceAll("[^\\p{L}\\p{N}]+", " ")          // punctuation, and % or _ for LIKE
                .trim();
    }
}
