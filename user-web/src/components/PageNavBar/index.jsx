import { NavLink } from 'react-router-dom'
import useT from '../../i18n/useT'
import HomeIcon from '../Icons/HomeIcon'
import './PageNavBar.css'

// The home link renders as an icon only, the rest as text labels.
const PAGE_LINKS = [
  { to: '/', labelKey: 'subnav.home', end: true, icon: true },
  // The all-news page. end: false so /search and /search?q=... both count as active.
  { to: '/search', labelKey: 'subnav.news', end: false },
  { to: '/events', labelKey: 'subnav.events', end: true },
  { to: '/gallery', labelKey: 'subnav.gallery', end: false },
  { to: '/writers', labelKey: 'subnav.writers', end: false },
  { to: '/about', labelKey: 'subnav.about', end: true },
  { to: '/contact', labelKey: 'subnav.contact', end: true },
]

function PageNavBar() {
  const t = useT()

  return (
    <nav className="page-nav" aria-label={t('subnav.label')}>
      <div className="page-nav-links">
        {PAGE_LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            aria-label={link.icon ? t(link.labelKey) : undefined}
            className={({ isActive }) =>
              `page-nav-link${link.icon ? ' page-nav-link-icon' : ''}${
                isActive ? ' active' : ''
              }`
            }
          >
            {link.icon ? <HomeIcon className="page-nav-icon" /> : t(link.labelKey)}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

export default PageNavBar
