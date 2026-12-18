import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { toggleTheme } from '../store/settingsSlice'
import { logout } from '../store/authSlice'
import useT from '../i18n/useT'
import LanguageMenu from './LanguageMenu'
import Avatar from './Avatar'
import { MoonIcon, SunIcon } from './Icons'

export default function NavBar() {
  const t = useT()
  const dispatch = useDispatch()
  const theme = useSelector((s) => s.settings.theme)
  const user = useSelector((s) => s.auth.user)

  return (
    <header className="nav">
      <Link to="/" className="nav-logo">
        <img src="/logo.svg" alt="" />
        <span>Siyah Beyaz Haber</span>
        <small>{t('nav.staff')}</small>
      </Link>

      <div className="nav-actions">
        {user && (
          <div className="dropdown">
            <button className="icon-btn user-btn">
              <Avatar name={user.fullName} photoUrl={user.photoUrl} size={32} />
              <span>{user.fullName}</span>
            </button>
            <div className="dropdown-menu">
              <span className="dropdown-label">{user.email}</span>
              <button onClick={() => dispatch(logout())}>{t('nav.logout')}</button>
            </div>
          </div>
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
    </header>
  )
}
