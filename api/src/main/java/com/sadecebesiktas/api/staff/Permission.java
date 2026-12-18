package com.sadecebesiktas.api.staff;

// what a permission group can allow, checked with hasAuthority('NEWS_EDIT') on the controllers
public enum Permission {
    STAFF_READ, STAFF_ADD, STAFF_EDIT, STAFF_DELETE,
    GROUPS_READ, GROUPS_ADD, GROUPS_EDIT, GROUPS_DELETE,
    // people sign up on the public site, so there is nothing to add here
    USERS_READ, USERS_EDIT, USERS_DELETE,
    NEWS_READ, NEWS_ADD, NEWS_EDIT, NEWS_DELETE,
    CATEGORIES_READ, CATEGORIES_ADD, CATEGORIES_EDIT, CATEGORIES_DELETE,
    TEAMS_READ, TEAMS_ADD, TEAMS_EDIT, TEAMS_DELETE,
    MATCHES_READ, MATCHES_ADD, MATCHES_EDIT, MATCHES_DELETE
}
