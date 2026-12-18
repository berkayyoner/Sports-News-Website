import { Link } from 'react-router-dom'
import useT from '../i18n/useT'

// also what staff see when they open a section they have no permission for
export default function NotFoundPage() {
  const t = useT()
  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        <h1 className="dashboard-title">{t('notFound.title')}</h1>
        <p className="dashboard-description">{t('notFound.hint')}</p>
        <Link to="/" className="btn-primary">{t('notFound.back')}</Link>
      </div>
    </div>
  )
}
