// Error codes the API sends that have a translation under "errors" in the i18n files.
const KNOWN_ERRORS = [
  'INVALID_CREDENTIALS',
  'EMAIL_TAKEN',
  'PASSWORD_REQUIRED',
  'CANNOT_DELETE_SELF',
  'STAFF_NOT_FOUND',
  'USER_NOT_FOUND',
  'INVALID_ROLE',
  'GROUP_NAME_TAKEN',
  'GROUP_IN_USE',
  'GROUP_NOT_FOUND',
  'SLUG_TAKEN',
  'INVALID_SLUG',
  'CATEGORY_IN_USE',
  'CATEGORY_NOT_FOUND',
  'TURKISH_REQUIRED',
  'DUPLICATE_LANGUAGE',
  'NEWS_NOT_FOUND',
  'NEWS_NOT_PUBLISHED',
  'TOO_MANY_PINNED',
  'TEAM_NAME_TAKEN',
  'TEAM_IN_USE',
  'TEAM_NOT_FOUND',
  'MATCH_NOT_FOUND',
  'SAME_TEAMS',
  'WRITER_NOT_FOUND',
  'WRITER_IN_USE',
  'ALBUM_NOT_FOUND',
  'FILE_EMPTY',
  'FILE_TOO_LARGE',
  'UNSUPPORTED_FILE_TYPE',
  'NOT_YOUR_PERMISSION',
  'SUPER_USER',
]

// Turn an axios error into a code the pages can translate.
export default function errorCode(error) {
  if (!error.response) return 'NETWORK'
  if (error.response.status === 413) return 'FILE_TOO_LARGE'
  const message = error.response.data?.message || ''
  const known = KNOWN_ERRORS.find((code) => message.includes(code))
  if (known) return known
  if (error.response.status === 401) return 'SESSION_EXPIRED'
  if (error.response.status === 403) return 'FORBIDDEN'
  if (error.response.status === 404) return 'NOT_FOUND'
  // field validation, the forms check the same rules so this is rare
  if (error.response.status === 400) return 'INVALID'
  return 'UNKNOWN'
}
