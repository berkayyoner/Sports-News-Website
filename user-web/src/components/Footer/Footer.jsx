import { Link } from 'react-router-dom'
import useT from '../../i18n/useT'
import './Footer.css'

const FOOTER_LINKS = [
  { id: 'about', path: '/about' },
  { id: 'contact', path: '/contact' },
  { id: 'privacy', path: '/privacy' },
  { id: 'terms', path: '/terms' },
]

function Footer() {
  const t = useT()

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-links">
          {FOOTER_LINKS.map((link) => (
            <Link key={link.id} to={link.path} className="footer-link">
              {t(`footer.${link.id}`)}
            </Link>
          ))}
        </div>
        <div className="footer-divider" />
        <div className="footer-copyright">
          <p>{t('footer.copyright').replace('{year}', new Date().getFullYear())}</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
