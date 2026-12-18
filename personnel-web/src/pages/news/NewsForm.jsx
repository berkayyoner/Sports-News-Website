import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api from '../../api/client'
import errorCode from '../../api/errorCode'
import { useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ImageUpload, { Thumb } from '../../components/ImageUpload'

const EMPTY_TEXT = { title: '', summary: '', content: '' }

// ISO time from the API -> value of a datetime-local input, in the browser's time zone
function toInput(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

export default function NewsForm() {
  const t = useT()
  const { id } = useParams()
  const navigate = useNavigate()
  const lang = useSelector((s) => s.settings.lang)
  const [form, setForm] = useState({ categoryId: '', writerId: '', status: 'DRAFT', imageUrl: '', publishedAt: '' })
  const [texts, setTexts] = useState({ tr: EMPTY_TEXT, en: EMPTY_TEXT })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const existing = useLoad(
    () => (id ? api.get(`/api/manage/news/${id}`).then((r) => r.data) : Promise.resolve(null)),
    [id],
  )
  // the public list is enough here and needs no category permission
  const categories = useLoad(() => api.get('/api/categories', { params: { lang } }).then((r) => r.data), [lang])

  const writers = useLoad(() => api.get('/api/manage/writers/all').then((r) => r.data).catch(() => []), [])

  useEffect(() => {
    const news = existing.data
    if (!news) return
    setForm({ categoryId: String(news.categoryId), writerId: news.writerId ? String(news.writerId) : '', status: news.status, imageUrl: news.imageUrl ?? '', publishedAt: toInput(news.publishedAt) })
    const byLang = { tr: EMPTY_TEXT, en: EMPTY_TEXT }
    news.translations.forEach((x) => {
      byLang[x.language] = { title: x.title, summary: x.summary ?? '', content: x.content }
    })
    setTexts(byLang)
  }, [existing.data])

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function changeText(language, e) {
    setTexts({ ...texts, [language]: { ...texts[language], [e.target.name]: e.target.value } })
  }

  // English is optional, but once something is written there title and text are needed
  const enUsed = Object.values(texts.en).some((v) => v.trim())

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const translations = [{ language: 'tr', ...texts.tr }]
    if (enUsed) translations.push({ language: 'en', ...texts.en })
    const body = { ...form, categoryId: Number(form.categoryId), writerId: form.writerId ? Number(form.writerId) : null,
      publishedAt: form.status === 'PUBLISHED' && form.publishedAt ? new Date(form.publishedAt).toISOString() : null, translations }
    try {
      if (id) await api.put(`/api/manage/news/${id}`, body)
      else await api.post('/api/manage/news', body)
      navigate('/news')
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
      <header className="page-head">
        <h1>{t(id ? 'news.edit' : 'news.add')}</h1>
      </header>

      <form className="form form-card form-wide" onSubmit={submit}>
        <div className="form-row">
          <label>
            {t('news.category')}
            <select name="categoryId" value={form.categoryId} onChange={change} required>
              <option value="" disabled>{t('news.pickCategory')}</option>
              {categories.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>
            {t('news.status')}
            <select name="status" value={form.status} onChange={change}>
              <option value="DRAFT">{t('news.statuses.DRAFT')}</option>
              <option value="PUBLISHED">{t('news.statuses.PUBLISHED')}</option>
            </select>
          </label>
        </div>
        {form.status === 'PUBLISHED' && (
          <label>
            {t('news.publishedAt')}
            <input type="datetime-local" name="publishedAt" value={form.publishedAt} onChange={change} />
            <small className="muted">{t('news.publishedAtHint')}</small>
          </label>
        )}
        {writers.data?.length > 0 && (
          <label>
            {t('writers.label')}
            <select name="writerId" value={form.writerId} onChange={change}>
              <option value="">{t('writers.none')}</option>
              {writers.data.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
            <small className="muted">{t('writers.hint')}</small>
          </label>
        )}
        <label>
          {t('news.imageUrl')}
          <span className="logo-field">
            <Thumb url={form.imageUrl} />
            <input type="text" name="imageUrl" value={form.imageUrl} onChange={change} maxLength={500} placeholder="https://" />
            <ImageUpload onUploaded={(url) => setForm((f) => ({ ...f, imageUrl: url }))} />
          </span>
          <small className="muted">{t('news.imageHint')}</small>
        </label>

        <TextFields legend={t('news.turkish')} value={texts.tr} onChange={(e) => changeText('tr', e)} required />
        <TextFields legend={t('news.english')} value={texts.en} onChange={(e) => changeText('en', e)} required={enUsed} />

        {error && <p className="form-error" role="alert">{t(`errors.${error}`)}</p>}

        <div className="form-actions">
          <Link className="btn btn-ghost" to="/news">{t('common.cancel')}</Link>
          <button className="btn" type="submit" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </section>
  )
}

// title, summary and text of one language
function TextFields({ legend, value, onChange, required }) {
  const t = useT()
  return (
    <fieldset className="lang-fields">
      <legend>{legend}</legend>
      <label>
        {t('news.title')}
        <input name="title" value={value.title} onChange={onChange} required={required} maxLength={200} />
      </label>
      <label>
        {t('news.summary')}
        <textarea name="summary" value={value.summary} onChange={onChange} maxLength={500} rows={2} />
      </label>
      <label>
        {t('news.content')}
        <textarea name="content" value={value.content} onChange={onChange} required={required} maxLength={20000} rows={10} />
        <small className="muted">{t('news.contentHint')}</small>
      </label>
    </fieldset>
  )
}
