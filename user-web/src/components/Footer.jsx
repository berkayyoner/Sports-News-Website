import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import useT from '../i18n/useT'
import { INFO_PAGES } from '../pages/InfoPage'

export default function Footer() {
  const t = useT()
  const lang = useSelector((s) => s.settings.lang)
  return (
    <footer className="footer">
      <div className="footer-inner">
        <Link to="/" className="footer-brand">
          <img src="/logo.png" alt="" />
          <span>Sadece Beşiktaş</span>
        </Link>
        <nav className="footer-links" aria-label={t('footer.links')}>
          {Object.entries(INFO_PAGES).map(([page, content]) => (
            <Link key={page} to={`/${page}`}>{(content[lang] || content.tr).title}</Link>
          ))}
        </nav>
        <p className="footer-note">
          © {new Date().getFullYear()} Sadece Beşiktaş. {t('footer.note')}
        </p>
      </div>
    </footer>
  )
}
