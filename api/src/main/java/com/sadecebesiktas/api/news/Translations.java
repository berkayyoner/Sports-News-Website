package com.sadecebesiktas.api.news;

import java.util.Collection;
import java.util.HashSet;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;

final class Translations {

    private Translations() {
    }

    // the requested language if it exists, otherwise Turkish, otherwise whatever is there
    static <T> Optional<T> pick(Collection<T> items, Function<T, Language> language, Language wanted) {
        return items.stream().filter(t -> language.apply(t) == wanted).findFirst()
                .or(() -> items.stream().filter(t -> language.apply(t) == Language.TR).findFirst())
                .or(() -> items.stream().findFirst());
    }

    // every language at most once and Turkish always present
    static <T> void check(Collection<T> items, Function<T, Language> language) {
        Set<Language> seen = new HashSet<>();
        for (T item : items) {
            if (!seen.add(language.apply(item))) throw new IllegalArgumentException("DUPLICATE_LANGUAGE");
        }
        if (!seen.contains(Language.TR)) throw new IllegalArgumentException("TURKISH_REQUIRED");
    }
}
