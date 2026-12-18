import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { sectionGroups } from '../sections'
import useT from '../i18n/useT'

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  )
}

// Welcome page with a quick link to every screen the staff member may open.
export default function HomePage({ user, sections }) {
  const t = useT()
  const lang = useSelector((s) => s.settings.lang)

  const quickLinks = sectionGroups(sections).flatMap((group) =>
    group.items
      .map((item) => ({
        key: item.key,
        to: item.path,
        label: t(`sections.${item.key}`),
        groupLabel: t(`sidebar.groups.${group.key}`),
      }))
      .sort((a, b) => a.label.localeCompare(b.label, lang)),
  )

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        <h1 className="dashboard-title">{t('home.welcome')}</h1>
        <p className="dashboard-greeting">{t('home.greeting').replace('{name}', user.fullName)}</p>
        <p className="dashboard-description">{t('home.description')}</p>

        {quickLinks.length > 0 ? (
          <section className="dashboard-section">
            <h2 className="dashboard-section-title">{t('home.quickLinks')}</h2>
            <ul className="dashboard-quick-links">
              {quickLinks.map((link) => (
                <li key={link.key}>
                  <Link to={link.to} className="dashboard-quick-link">
                    <span className="dashboard-quick-link-group">{link.groupLabel}</span>
                    <span className="dashboard-quick-link-row">
                      <span className="dashboard-quick-link-label">{link.label}</span>
                      <ArrowIcon />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <p className="dashboard-description">{t('home.noPermission')}</p>
        )}
      </div>
    </div>
  )
}
