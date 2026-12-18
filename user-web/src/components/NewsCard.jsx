import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import formatDate from '../i18n/formatDate'
import NewsImage from './NewsImage'

export default function NewsCard({ news }) {
  const lang = useSelector((s) => s.settings.lang)
  return (
    <li className="news-card">
      <Link to={`/news/${news.id}`}>
        <NewsImage url={news.imageUrl} />
        <div className="news-card-body">
          <p className="news-meta">
            <span className="news-category">{news.category.name}</span>
            <time dateTime={news.publishedAt}>{formatDate(news.publishedAt, lang)}</time>
          </p>
          <h3>{news.title}</h3>
          {news.writerName && <p className="news-writer">{news.writerName}</p>}
          {news.summary && <p className="news-summary">{news.summary}</p>}
        </div>
      </Link>
    </li>
  )
}
