// Error codes the API sends that have a translation under "errors" in the i18n files.
const KNOWN_ERRORS = [
  'EMAIL_TAKEN',
  'INVALID_CREDENTIALS',
  'TERMS_NOT_ACCEPTED',
  'USER_NOT_FOUND',
  'NEWS_NOT_FOUND',
  'DUPLICATE_PLATFORM',
  'INVALID_URL',
  'FILE_EMPTY',
  'FILE_TOO_LARGE',
  'UNSUPPORTED_FILE_TYPE',
]

// Turn an axios error into a code the pages can translate.
// The API puts its code in `message`; validation errors look like "acceptTerms: TERMS_NOT_ACCEPTED".
export default function errorCode(error) {
  if (!error.response) return 'NETWORK'
  if (error.response.status === 413) return 'FILE_TOO_LARGE'
  const message = error.response.data?.message || ''
  return KNOWN_ERRORS.find((code) => message.includes(code)) || 'UNKNOWN'
}
