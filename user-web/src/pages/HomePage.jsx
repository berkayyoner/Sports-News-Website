import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import useFetch from '../api/useFetch'
import useT from '../i18n/useT'
import NewsCard from '../components/NewsCard'
import PinnedSlider from '../components/PinnedSlider'
import NextMatch from '../components/NextMatch'
import MatchCalendar from '../components/MatchCalendar'

const LATEST_COUNT = 20

export default function HomePage() {
  const t = useT()
  const lang = useSelector((s) => s.settings.lang)
  const [category, setCategory] = useState('')

  const pinned = useFetch(`/api/news/pinned?lang=${lang}`)
  const categories = useFetch(`/api/categories?lang=${lang}`)
  const latest = useFetch(
    category
      ? `/api/news?lang=${lang}&category=${category}&size=${LATEST_COUNT}`
      : `/api/news/latest?lang=${lang}&limit=${LATEST_COUNT}`,
  )
  // the category list is paged, the latest list is a plain array
  const news = latest.data?.items ?? latest.data

  return (
    <>
      <h1 className="visually-hidden">Siyah Beyaz Haber</h1>
      {pinned.data?.length > 0 && <PinnedSlider news={pinned.data} />}

      <section className="fixtures" aria-label={t('matches.title')}>
        <NextMatch />
        <MatchCalendar />
      </section>

      {categories.data && (
        <div className="category-bar">
          {[{ slug: '', name: t('home.all') }, ...categories.data].map((c) => (
            <button
              key={c.slug}
              className={c.slug === category ? 'active' : ''}
              aria-pressed={c.slug === category}
              onClick={() => setCategory(c.slug)}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {latest.error && <p className="form-error">{t(`errors.${latest.error}`)}</p>}
      {!latest.error && !news && <p className="loading">{t('common.loading')}</p>}
      {news?.length === 0 && <p className="loading">{t('home.empty')}</p>}
      {news?.length > 0 && (
        <>
          <ul className="news-list">
            {news.map((item) => <NewsCard key={item.id} news={item} />)}
          </ul>
          <p className="see-all">
            <Link className="btn" to="/search">{t('home.seeAll')}</Link>
          </p>
        </>
      )}
    </>
  )
}
