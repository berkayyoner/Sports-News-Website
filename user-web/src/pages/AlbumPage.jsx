import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { fileUrl } from '../api/client'
import useFetch from '../api/useFetch'
import useT from '../i18n/useT'
import formatDate from '../i18n/formatDate'
import { ChevronLeftIcon, ChevronRightIcon } from '../components/Icons'

export default function AlbumPage() {
  const t = useT()
  const { id } = useParams()
  const lang = useSelector((s) => s.settings.lang)
  const { data: album, error } = useFetch(`/api/albums/${id}?lang=${lang}`)
  const [open, setOpen] = useState(null)
  const dialog = useRef(null)

  function show(index) {
    setOpen(index)
    dialog.current?.showModal()
  }

  function step(by) {
    setOpen((current) => (current + by + album.pictures.length) % album.pictures.length)
  }

  if (error) {
    return (
      <section className="not-found">
        <h1>{t(`errors.${error}`)}</h1>
        <Link className="btn" to="/gallery">{t('gallery.back')}</Link>
      </section>
    )
  }
  if (!album) return <p className="loading">{t('common.loading')}</p>

  return (
    <section>
      <p className="news-meta">
        <span className="news-category">{album.category.name}</span>
        <time dateTime={album.createdAt}>{formatDate(album.createdAt, lang)}</time>
      </p>
      <h1 className="search-title">{album.title}</h1>

      <ul className="picture-grid">
        {album.pictures.map((url, i) => (
          <li key={url}>
            <button onClick={() => show(i)} aria-label={`${album.title} ${i + 1}`}>
              <img src={fileUrl(url)} alt="" loading="lazy" />
            </button>
          </li>
        ))}
      </ul>

      <dialog ref={dialog} className="lightbox" onClose={() => setOpen(null)} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        {open !== null && (
          <>
            <img src={fileUrl(album.pictures[open])} alt="" />
            <div className="lightbox-bar">
              <button className="icon-btn" onClick={() => step(-1)} aria-label={t('pager.previous')}><ChevronLeftIcon size={20} /></button>
              <span>{open + 1} / {album.pictures.length}</span>
              <button className="icon-btn" onClick={() => step(1)} aria-label={t('pager.next')}><ChevronRightIcon size={20} /></button>
              <button className="btn btn-outline" onClick={() => dialog.current.close()}>{t('gallery.close')}</button>
            </div>
          </>
        )}
      </dialog>

      <Link className="btn btn-outline" to="/gallery">{t('gallery.back')}</Link>
    </section>
  )
}
