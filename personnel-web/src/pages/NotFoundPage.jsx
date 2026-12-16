import { Link } from 'react-router-dom'
import useT from '../i18n/useT'

// also what staff see when they open a section they have no permission for
export default function NotFoundPage() {
  const t = useT()
  return (
    <section className="centered">
      <h1>{t('notFound.title')}</h1>
      <p className="muted">{t('notFound.hint')}</p>
      <Link className="btn" to="/">{t('notFound.back')}</Link>
    </section>
  )
}
