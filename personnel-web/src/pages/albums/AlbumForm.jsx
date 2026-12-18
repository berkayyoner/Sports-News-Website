import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api, { fileUrl } from '../../api/client'
import errorCode from '../../api/errorCode'
import { useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ImageUpload from '../../components/ImageUpload'
import { ArrowDownIcon, ArrowUpIcon, TrashIcon } from '../../components/Icons'

export default function AlbumForm() {
  const t = useT()
  const { id } = useParams()
  const navigate = useNavigate()
  const lang = useSelector((s) => s.settings.lang)
  const [form, setForm] = useState({ title: '', categoryId: '' })
  const [pictures, setPictures] = useState([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const existing = useLoad(
    () => (id ? api.get(`/api/manage/albums/${id}`).then((r) => r.data) : Promise.resolve(null)),
    [id],
  )
  const categories = useLoad(() => api.get('/api/categories', { params: { lang } }).then((r) => r.data), [lang])

  useEffect(() => {
    const album = existing.data
    if (!album) return
    setForm({ title: album.title, categoryId: String(album.category.id) })
    setPictures(album.pictures)
  }, [existing.data])

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function move(index, by) {
    const next = [...pictures]
    ;[next[index], next[index + by]] = [next[index + by], next[index]]
    setPictures(next)
  }

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const body = { title: form.title, categoryId: Number(form.categoryId), pictures }
    try {
      if (id) await api.put(`/api/manage/albums/${id}`, body)
      else await api.post('/api/manage/albums', body)
      navigate('/albums')
    } catch (err) {
      setError(errorCode(err))
      setSaving(false)
    }
  }

  const loadError = existing.error || categories.error
  if (existing.loading || (categories.loading && !categories.data)) return <p className="loading">{t('common.loading')}</p>
  if (loadError) return <p className="form-error" role="alert">{t(`errors.${loadError}`)}</p>

  return (
    <section>
      <header className="page-head"><h1>{t(id ? 'albums.edit' : 'albums.add')}</h1></header>

      <form className="form form-card form-wide" onSubmit={submit}>
        <div className="form-row">
          <label>
            {t('albums.title')}
            <input name="title" value={form.title} onChange={change} required maxLength={120} autoFocus />
          </label>
          <label>
            {t('news.category')}
            <select name="categoryId" value={form.categoryId} onChange={change} required>
              <option value="" disabled>{t('news.pickCategory')}</option>
              {categories.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        </div>

        <fieldset className="lang-fields">
          <legend>{t('albums.pictures')} ({pictures.length}/40)</legend>
          <ImageUpload multiple label={t('albums.addPictures')} onUploaded={(url) => setPictures((list) => (list.length < 40 ? [...list, url] : list))} />
          <small className="muted">{t('albums.coverHint')}</small>
          <ul className="picture-list">
            {pictures.map((url, i) => (
              <li key={url}>
                <img src={fileUrl(url)} alt="" />
                <span className="actions">
                  <button type="button" className="icon-btn" disabled={i === 0} onClick={() => move(i, -1)} aria-label={t('news.moveUp')}><ArrowUpIcon size={16} /></button>
                  <button type="button" className="icon-btn" disabled={i === pictures.length - 1} onClick={() => move(i, 1)} aria-label={t('news.moveDown')}><ArrowDownIcon size={16} /></button>
                  <button type="button" className="icon-btn" onClick={() => setPictures(pictures.filter((p) => p !== url))} aria-label={t('common.delete')}><TrashIcon size={16} /></button>
                </span>
              </li>
            ))}
          </ul>
        </fieldset>

        {error && <p className="form-error" role="alert">{t(`errors.${error}`)}</p>}

        <div className="form-actions">
          <Link className="btn btn-ghost" to="/albums">{t('common.cancel')}</Link>
          <button className="btn" type="submit" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </section>
  )
}
