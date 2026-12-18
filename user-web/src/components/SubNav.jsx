import { NavLink } from 'react-router-dom'
import useT from '../i18n/useT'

const LINKS = [
  { to: '/search', key: 'news' },
  { to: '/events', key: 'events' },
  { to: '/gallery', key: 'gallery' },
  { to: '/writers', key: 'writers' },
  { to: '/about', key: 'about' },
  { to: '/contact', key: 'contact' },
]

// Page links under the top bar, scrolls sideways on narrow screens.
export default function SubNav() {
  const t = useT()
  return (
    <nav className="subnav" aria-label={t('subnav.label')}>
      <div className="subnav-inner">
        {LINKS.map(({ to, key }) => (
          <NavLink key={to} to={to}>{t(`subnav.${key}`)}</NavLink>
        ))}
      </div>
    </nav>
  )
}
