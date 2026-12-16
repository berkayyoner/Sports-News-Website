// Error codes the API sends that have a translation under "errors" in the i18n files.
const KNOWN_ERRORS = ['INVALID_CREDENTIALS']

// Turn an axios error into a code the pages can translate.
export default function errorCode(error) {
  if (!error.response) return 'NETWORK'
  const message = error.response.data?.message || ''
  const known = KNOWN_ERRORS.find((code) => message.includes(code))
  if (known) return known
  if (error.response.status === 401) return 'SESSION_EXPIRED'
  if (error.response.status === 403) return 'FORBIDDEN'
  return 'UNKNOWN'
}
