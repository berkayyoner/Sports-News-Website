import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import useT from '../i18n/useT'
import NewsImage from './NewsImage'
import { ChevronLeftIcon, ChevronRightIcon } from './Icons'

const SLIDE_MS = 6000

export default function PinnedSlider({ news }) {
  const t = useT()
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = news.length

  // restarts after every change, so a click also gives the new slide its full time
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (paused || calm || count < 2) return
    const timer = setTimeout(() => setCurrent((current + 1) % count), SLIDE_MS)
    return () => clearTimeout(timer)
  }, [current, paused, count])

  return (
    <section
      className="slider"
      aria-label={t('home.pinned')}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="slider-window">
        <div className="slider-track" style={{ transform: `translateX(-${current * 100}%)` }}>
          {news.map((item, i) => (
            <Link key={item.id} to={`/news/${item.id}`} className="slide" inert={i !== current}>
              <NewsImage url={item.imageUrl} />
              <div className="slide-text">
                <span className="news-category">{item.category.name}</span>
                <h2>{item.title}</h2>
                {item.summary && <p>{item.summary}</p>}
              </div>
            </Link>
          ))}
        </div>
        {count > 1 && (
          <>
            <button
              className="slider-arrow prev"
              onClick={() => setCurrent((current + count - 1) % count)}
              aria-label={t('home.previous')}
            >
              <ChevronLeftIcon />
            </button>
            <button
              className="slider-arrow next"
              onClick={() => setCurrent((current + 1) % count)}
              aria-label={t('home.next')}
            >
              <ChevronRightIcon />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="slider-pages">
          {news.map((item, i) => (
            <button
              key={item.id}
              className={i === current ? 'active' : ''}
              onClick={() => setCurrent(i)}
              aria-label={item.title}
              aria-current={i === current}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
