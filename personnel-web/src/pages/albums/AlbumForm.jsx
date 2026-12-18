import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api, { fileUrl } from '../../api/client'
import errorCode from '../../api/errorCode'
import { useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ImageUpload from '../../components/ImageUpload/ImageUpload'

const MAX_PICTURES = 40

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
  if (existing.loading || (categories.loading && !categories.data)) {
    return (
      <div className="form-container">
        <div className="loading">{t('common.loading')}</div>
      </div>
    )
  }
  if (loadError) {
    return (
      <div className="form-container">
        <div className="error-message">{t(`errors.${loadError}`)}</div>
      </div>
    )
  }

  return (
    <div className="form-container">
      <div className="form-header">
        <h1>{t(id ? 'albums.edit' : 'albums.add')}</h1>
      </div>

      {error && <div className="error-message">{t(`errors.${error}`)}</div>}

      <form className="gallery-album-form" onSubmit={submit}>
        <div className="form-group">
          <label htmlFor="album-category">{t('news.category')} *</label>
          <select id="album-category" name="categoryId" value={form.categoryId} onChange={change} required>
            <option value="" disabled>{t('news.pickCategory')}</option>
            {categories.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="album-title">{t('albums.title')} *</label>
          <input id="album-title" type="text" name="title" value={form.title} onChange={change} required maxLength="120" />
        </div>

        <div className="pictures-section">
          <h2>{t('albums.pictures')} ({pictures.length}/{MAX_PICTURES})</h2>
          {pictures.map((url, index) => (
            <div key={url} className="picture-block">
              <span className="picture-order-label">#{index + 1}</span>
              <div className="picture-preview">
                <img src={fileUrl(url)} alt="" />
              </div>
              <div className="picture-actions">
                <button type="button" onClick={() => move(index, -1)} disabled={index === 0}>
                  {t('news.moveUp')}
                </button>
                <button type="button" onClick={() => move(index, 1)} disabled={index === pictures.length - 1}>
                  {t('news.moveDown')}
                </button>
                <button type="button" className="action-btn" onClick={() => setPictures(pictures.filter((p) => p !== url))}>
                  {t('common.delete')}
                </button>
              </div>
            </div>
          ))}
          <ImageUpload
            multiple
            disabled={pictures.length >= MAX_PICTURES}
            onUploaded={(url) => setPictures((list) => (list.length < MAX_PICTURES ? [...list, url] : list))}
          />
          <span className="field-hint">{t('albums.coverHint')}</span>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={() => navigate('/albums')} disabled={saving}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </div>
  )
}
