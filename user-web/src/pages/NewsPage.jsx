import { Link, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import useFetch from '../api/useFetch'
import useT from '../i18n/useT'
import formatDate from '../i18n/formatDate'
import Comments from '../components/Comments'
import NewsImage from '../components/NewsImage'

export default function NewsPage() {
  const t = useT()
  const { id } = useParams()
  const lang = useSelector((s) => s.settings.lang)
  const { data: news, error } = useFetch(`/api/news/${id}?lang=${lang}`)

  if (error) {
    return (
      <section className="not-found">
        <h1>{t(`errors.${error}`)}</h1>
        <Link className="btn" to="/">{t('notFound.back')}</Link>
      </section>
    )
  }
  if (!news) return <p className="loading">{t('common.loading')}</p>

  return (
    <article className="article">
      <p className="news-meta">
        <span className="news-category">{news.category.name}</span>
        <time dateTime={news.publishedAt}>{formatDate(news.publishedAt, lang)}</time>
      </p>
      <h1>{news.title}</h1>
      {news.writerName && (
        <p className="news-writer">
          {t('writers.by')}: <Link to={`/writers/${news.writerId}`}>{news.writerName}</Link>
        </p>
      )}
      {news.summary && <p className="article-summary">{news.summary}</p>}
      <NewsImage url={news.imageUrl} />
      <div className="article-text">
        {news.content.split(/\n+/).map((paragraph, i) => <p key={i}>{paragraph}</p>)}
      </div>
      <Comments newsId={news.id} />
    </article>
  )
}
