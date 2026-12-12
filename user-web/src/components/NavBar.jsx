import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { toggleTheme } from '../store/settingsSlice'
import { logout } from '../store/authSlice'
import useT from '../i18n/useT'
import LanguageMenu from './LanguageMenu'
import { MoonIcon, SearchIcon, SunIcon, UserIcon } from './Icons'

export default function NavBar() {
  const t = useT()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const theme = useSelector((s) => s.settings.theme)
  const user = useSelector((s) => s.auth.user)
  const [query, setQuery] = useState('')

  function search(e) {
    e.preventDefault()
    const q = query.trim()
    if (q) navigate(`/search?q=${encodeURIComponent(q)}`)
  }

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="nav-logo">
          <img src="/logo.png" alt="Sadece Beşiktaş" />
          <span>Sadece Beşiktaş</span>
        </Link>

        <form className="nav-search" onSubmit={search} role="search">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('nav.searchPlaceholder')}
            aria-label={t('nav.searchPlaceholder')}
          />
          <button type="submit" aria-label={t('nav.search')}>
            <SearchIcon size={18} />
          </button>
        </form>

        <div className="nav-actions">
          {user ? (
            <div className="dropdown">
              <button className="avatar" aria-label={user.fullName} title={user.fullName}>
                {initials(user.fullName)}
              </button>
              <div className="dropdown-menu">
                <span className="dropdown-label">{user.fullName}</span>
                <button onClick={() => dispatch(logout())}>{t('nav.logout')}</button>
              </div>
            </div>
          ) : (
            <Link
              to="/login"
              state={{ from: location.pathname + location.search }}
              className="icon-btn"
              aria-label={t('nav.login')}
              title={t('nav.login')}
            >
              <UserIcon />
            </Link>
          )}
          <button
            className="icon-btn"
            onClick={() => dispatch(toggleTheme())}
            aria-label={t('nav.theme')}
            title={t('nav.theme')}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <LanguageMenu />
        </div>
      </div>
    </header>
  )
}

function initials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toLocaleUpperCase('tr'))
    .join('')
}
