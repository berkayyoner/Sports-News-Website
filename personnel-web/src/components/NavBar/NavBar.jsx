import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { toggleTheme } from '../../store/settingsSlice'
import { logout } from '../../store/authSlice'
import useT from '../../i18n/useT'
import BrandLogo from '../BrandLogo/BrandLogo'
import SunIcon from '../Icons/SunIcon'
import MoonIcon from '../Icons/MoonIcon'
import LanguageSelector from '../LanguageSelector/LanguageSelector'

// variant "login": the bar sits inside the sign-in panel, without the brand block
export default function NavBar({ drawerOpen = false, onToggleDrawer, variant }) {
  const t = useT()
  const dispatch = useDispatch()
  const theme = useSelector((s) => s.settings.theme)
  const user = useSelector((s) => s.auth.user)
  const themeLabel = t(theme === 'light' ? 'nav.toDark' : 'nav.toLight')

  return (
    <nav className={variant === 'login' ? 'navbar navbar-login' : 'navbar'}>
      {/* Left: drawer toggle (mobile only) and logo */}
      <div className="navbar-left">
        {onToggleDrawer && (
          <button
            type="button"
            className="navbar-menu-toggle"
            onClick={onToggleDrawer}
            aria-label={t('sidebar.toggle')}
            aria-expanded={drawerOpen}
            title={t('sidebar.toggle')}
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="var(--color-text-primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </button>
        )}
        <Link to="/" className="navbar-logo">
          <BrandLogo size="small" />
          <span className="navbar-brand-text">
            <span className="navbar-brand-name">Sports News</span>
            <span className="navbar-brand-subtitle">{t('nav.staff')}</span>
          </span>
        </Link>
      </div>

      {/* Right: name with hover logout (signed in only), color mode, language */}
      <div className="navbar-right">
        {user && (
          <div className="name-wrapper">
            <span className="personnel-name">{user.fullName}</span>
            <button
              className="logout-btn"
              onClick={() => dispatch(logout())}
              aria-label={t('nav.logout')}
              title={t('nav.logout')}
            >
              {t('nav.logout')}
            </button>
          </div>
        )}

        <button
          className="nav-button color-mode-toggle"
          onClick={() => dispatch(toggleTheme())}
          aria-label={themeLabel}
          title={themeLabel}
        >
          {theme === 'light' ? (
            <MoonIcon className="color-mode-icon" color="var(--color-text-primary)" />
          ) : (
            <SunIcon className="color-mode-icon" color="var(--color-text-primary)" />
          )}
        </button>

        <LanguageSelector />
      </div>
    </nav>
  )
}
