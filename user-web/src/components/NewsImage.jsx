import { fileUrl } from '../api/client'

// News photo, or the club logo on black when the news has none.
export default function NewsImage({ url, className = '' }) {
  if (url) return <img className={`news-image ${className}`} src={fileUrl(url)} alt="" />
  return (
    <span className={`news-image news-image-empty ${className}`}>
      <img src="/logo.svg" alt="" />
    </span>
  )
}
