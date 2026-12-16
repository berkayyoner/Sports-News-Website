import { NavLink } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { setSidebarOpen } from '../store/settingsSlice'
import useT from '../i18n/useT'
import { ChevronLeftIcon, HomeIcon } from './Icons'

// Full list when open, only the icons when closed.
export default function Sidebar({ sections }) {
  const t = useT()
  const dispatch = useDispatch()
  const open = useSelector((s) => s.settings.sidebarOpen)
  const toggleLabel = t(open ? 'sidebar.close' : 'sidebar.open')

  // on a phone the open sidebar covers the page, so close it once a screen is picked
  function picked() {
    if (window.matchMedia('(max-width: 800px)').matches) dispatch(setSidebarOpen(false))
  }

  return (
    <aside className={open ? 'sidebar open' : 'sidebar'}>
      <div className="sidebar-head">
        <span>{t('sidebar.title')}</span>
        <button
          className="sidebar-toggle"
          onClick={() => dispatch(setSidebarOpen(!open))}
          aria-expanded={open}
          aria-label={toggleLabel}
          title={toggleLabel}
        >
          <ChevronLeftIcon size={18} />
        </button>
      </div>
      <nav aria-label={t('sidebar.title')}>
        <NavLink to="/" end onClick={picked} title={t('sidebar.home')}>
          <HomeIcon />
          <span>{t('sidebar.home')}</span>
        </NavLink>
        {sections.map(({ key, path, Icon }) => (
          <NavLink key={key} to={path} onClick={picked} title={t(`sections.${key}`)}>
            <Icon />
            <span>{t(`sections.${key}`)}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
