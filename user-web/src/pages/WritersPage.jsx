import { Link } from 'react-router-dom'
import useFetch from '../api/useFetch'
import useT from '../i18n/useT'
import Avatar from '../components/Avatar'

export default function WritersPage() {
  const t = useT()
  const { data, error } = useFetch('/api/writers')

  return (
    <section>
      <h1 className="search-title">{t('writers.title')}</h1>
      {error && <p className="form-error">{t(`errors.${error}`)}</p>}
      {!error && !data && <p className="loading">{t('common.loading')}</p>}
      {data?.length === 0 && <p className="loading">{t('writers.empty')}</p>}
      {data?.length > 0 && (
        <ul className="writer-grid">
          {data.map((writer) => (
            <li key={writer.id}>
              <Link to={`/writers/${writer.id}`} className="writer-card">
                <Avatar name={writer.name} photoUrl={writer.photoUrl} size={72} />
                <h3>{writer.name}</h3>
                {writer.bio && <p className="muted">{writer.bio}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
