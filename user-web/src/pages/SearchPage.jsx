import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import useFetch from '../api/useFetch'
import useT from '../i18n/useT'
import NewsCard from '../components/NewsCard'
import Pager from '../components/Pager'

const PAGE_SIZE = 10

// Search results for ?q=, or all news when there is no query.
export default function SearchPage() {
  const t = useT()
  const lang = useSelector((s) => s.settings.lang)
  const [params, setParams] = useSearchParams()
  const q = (params.get('q') || '').trim()
  // the address counts pages from 1
  const page = Math.max(parseInt(params.get('page'), 10) || 1, 1) - 1

  const paging = `lang=${lang}&page=${page}&size=${PAGE_SIZE}`
  const { data, error } = useFetch(
    q ? `/api/news/search?q=${encodeURIComponent(q)}&${paging}` : `/api/news?${paging}`,
  )

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [q, page])

  function goTo(newPage) {
    const next = { page: newPage + 1 }
    if (q) next.q = q
    setParams(next)
  }

  return (
    <section>
      <h1 className="search-title">{q ? `${t('search.results')}: “${q}”` : t('search.allNews')}</h1>

      {error && <p className="form-error">{t(`errors.${error}`)}</p>}
      {!error && !data && <p className="loading">{t('common.loading')}</p>}
      {data && <p className="search-count">{data.totalItems} {t('search.count')}</p>}
      {data?.totalItems === 0 && (
        <div className="not-found">
          <p>{t('search.empty')}</p>
          <Link className="btn" to="/">{t('notFound.back')}</Link>
        </div>
      )}
      {data?.items.length > 0 && (
        <ul className="news-list">
          {data.items.map((item) => <NewsCard key={item.id} news={item} />)}
        </ul>
      )}
      {data && <Pager page={page} totalPages={data.totalPages} onChange={goTo} />}
    </section>
  )
}
