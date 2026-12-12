import { Link } from 'react-router-dom'
import useT from '../i18n/useT'

export default function NotFoundPage() {
  const t = useT()
  return (
    <section className="not-found">
      <h1>{t('notFound.title')}</h1>
      <Link className="btn" to="/">{t('notFound.back')}</Link>
    </section>
  )
}
