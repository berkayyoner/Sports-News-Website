// Permissions are named AREA_ACTION on the API, e.g. NEWS_EDIT.
// The group form shows them as a table with an area on every row.
export const AREAS = ['NEWS', 'WRITERS', 'ALBUMS', 'CATEGORIES', 'MATCHES', 'TEAMS', 'USERS', 'STAFF', 'GROUPS']
export const ACTIONS = ['READ', 'ADD', 'EDIT', 'DELETE']

// people sign up on the public site, so there is no USERS_ADD
export function exists(permission) {
  return permission !== 'USERS_ADD'
}

export function ownsAll(mine, permissions) {
  return permissions.every((p) => mine.includes(p))
}
