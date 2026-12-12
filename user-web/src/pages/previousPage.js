// The page the user came from (set by the login link), so we can send them back after signing in.
// Never send them back to the login or register page itself.
export default function previousPage(location) {
  const from = location.state?.from
  if (!from || from.startsWith('/login') || from.startsWith('/register')) return '/'
  return from
}
