import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { setSidebarOpen } from '../../store/settingsSlice'
import { sectionGroups } from '../../sections'
import useT from '../../i18n/useT'
import ChevronIcon from '../Icons/ChevronIcon'

// On mobile (<=768px) the sidebar is an off-canvas drawer controlled by the
// NavBar toggle (drawerOpen / onCloseDrawer). On desktop these props are unused.
export default function Sidebar({ sections, drawerOpen = false, onCloseDrawer }) {
  const t = useT()
  const dispatch = useDispatch()
  const isOpen = useSelector((s) => s.settings.sidebarOpen)
  const lang = useSelector((s) => s.settings.lang)

  // only the sections the signed-in staff member may open, each group sorted by its label
  const groups = sectionGroups(sections).map((group) => ({
    ...group,
    items: [...group.items].sort((a, b) => t(`sections.${a.key}`).localeCompare(t(`sections.${b.key}`), lang)),
  }))

  return (
    <div className={`sidebar-wrapper ${isOpen ? 'open' : 'closed'}${drawerOpen ? ' drawer-open' : ''}`}>
      {drawerOpen && <div className="sidebar-backdrop" onClick={onCloseDrawer} aria-hidden="true" />}
      <button
        className="sidebar-toggle"
        onClick={() => dispatch(setSidebarOpen(!isOpen))}
        aria-label={t('sidebar.toggle')}
        title={t('sidebar.toggle')}
      >
        <ChevronIcon
          className="sidebar-toggle-icon"
          color="var(--color-text-primary)"
          direction={isOpen ? 'left' : 'right'}
        />
      </button>

      <aside className="sidebar">
        <button
          type="button"
          className="sidebar-drawer-close"
          onClick={onCloseDrawer}
          aria-label={t('sidebar.toggle')}
          title={t('sidebar.toggle')}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
          </svg>
        </button>
        <nav className="sidebar-nav">
          <ul className="sidebar-menu">
            <li>
              <Link to="/" className="sidebar-link" onClick={onCloseDrawer}>
                {t('sidebar.home')}
              </Link>
            </li>
            {groups.map((group) => (
              <li key={group.key} className="sidebar-group">
                <span className="sidebar-group-label">{t(`sidebar.groups.${group.key}`)}</span>
                <ul className="sidebar-group-items">
                  {group.items.map((item) => (
                    <li key={item.key}>
                      <Link to={item.path} className="sidebar-link" onClick={onCloseDrawer}>
                        {t(`sections.${item.key}`)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </div>
  )
}
