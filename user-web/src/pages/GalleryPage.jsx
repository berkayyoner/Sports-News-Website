import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import useFetch from '../api/useFetch'
import useT from '../i18n/useT'
import formatDate from '../i18n/formatDate'
import Pager from '../components/Pager'
import NewsImage from '../components/NewsImage'

const PAGE_SIZE = 12

// Photo albums, filtered by category with ?category=slug.
export default function GalleryPage() {
  const t = useT()
  const lang = useSelector((s) => s.settings.lang)
  const [params, setParams] = useSearchParams()
  const category = params.get('category') || ''
  const page = Math.max(parseInt(params.get('page'), 10) || 1, 1) - 1

  const categories = useFetch(`/api/categories?lang=${lang}`)
  const { data, error } = useFetch(
    `/api/albums?lang=${lang}&page=${page}&size=${PAGE_SIZE}${category ? `&category=${category}` : ''}`,
  )

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [category, page])

  function pick(slug) {
    setParams(slug ? { category: slug } : {})
  }

  function goTo(newPage) {
    const next = { page: newPage + 1 }
    if (category) next.category = category
    setParams(next)
  }

  return (
    <section>
      <h1 className="search-title">{t('gallery.title')}</h1>

      {categories.data && (
        <div className="category-bar">
          {[{ slug: '', name: t('home.all') }, ...categories.data].map((c) => (
            <button key={c.slug} className={c.slug === category ? 'active' : ''} aria-pressed={c.slug === category} onClick={() => pick(c.slug)}>
              {c.name}
            </button>
          ))}
        </div>
      )}

      {error && <p className="form-error">{t(`errors.${error}`)}</p>}
      {!error && !data && <p className="loading">{t('common.loading')}</p>}
      {data?.items.length === 0 && <p className="loading">{t('gallery.empty')}</p>}
      {data?.items.length > 0 && (
        <ul className="album-grid">
          {data.items.map((album) => (
            <li key={album.id}>
              <Link to={`/gallery/${album.id}`} className="album-card">
                <NewsImage url={album.coverUrl} />
                <div className="album-card-body">
                  <span className="news-category">{album.category.name}</span>
                  <h3>{album.title}</h3>
                  <p className="muted">
                    {album.pictureCount} {t('gallery.pictures')} · {formatDate(album.createdAt, lang)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {data && <Pager page={page} totalPages={data.totalPages} onChange={goTo} />}
    </section>
  )
}

