import { useEffect } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import useFetch from '../api/useFetch'
import useT from '../i18n/useT'
import Avatar from '../components/Avatar'
import NewsCard from '../components/NewsCard'
import Pager from '../components/Pager'

const PAGE_SIZE = 10

// A writer and their columns.
export default function WriterPage() {
  const t = useT()
  const { id } = useParams()
  const lang = useSelector((s) => s.settings.lang)
  const [params, setParams] = useSearchParams()
  const page = Math.max(parseInt(params.get('page'), 10) || 1, 1) - 1

  const writer = useFetch(`/api/writers/${id}`)
  const columns = useFetch(`/api/news?lang=${lang}&writer=${id}&page=${page}&size=${PAGE_SIZE}`)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])

  if (writer.error) {
    return (
      <section className="not-found">
        <h1>{t(`errors.${writer.error}`)}</h1>
        <Link className="btn" to="/writers">{t('writers.back')}</Link>
      </section>
    )
  }
  if (!writer.data) return <p className="loading">{t('common.loading')}</p>

  return (
    <section>
      <header className="writer-head">
        <Avatar name={writer.data.name} photoUrl={writer.data.photoUrl} size={96} />
        <div>
          <h1>{writer.data.name}</h1>
          {writer.data.bio && <p className="muted">{writer.data.bio}</p>}
        </div>
      </header>

      <h2 className="writer-columns-title">{t('writers.columns')}</h2>
      {columns.error && <p className="form-error">{t(`errors.${columns.error}`)}</p>}
      {!columns.error && !columns.data && <p className="loading">{t('common.loading')}</p>}
      {columns.data?.items.length === 0 && <p className="loading">{t('writers.noColumns')}</p>}
      {columns.data?.items.length > 0 && (
        <ul className="news-list">
          {columns.data.items.map((item) => <NewsCard key={item.id} news={item} />)}
        </ul>
      )}
      {columns.data && <Pager page={page} totalPages={columns.data.totalPages} onChange={(p) => setParams({ page: p + 1 })} />}
    </section>
  )
}
