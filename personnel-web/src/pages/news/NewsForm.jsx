import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api, { fileUrl } from '../../api/client'
import errorCode from '../../api/errorCode'
import { useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ImageUpload from '../../components/ImageUpload/ImageUpload'
import AddLanguageButtons, { RemoveLanguageButton } from '../../components/AddLanguageButtons/AddLanguageButtons'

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
  // the English text is optional, its box opens with a button
  const [enOpen, setEnOpen] = useState(false)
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
    setEnOpen(Object.values(byLang.en).some((v) => v.trim()))
  }, [existing.data])

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function changeText(language, e) {
    setTexts({ ...texts, [language]: { ...texts[language], [e.target.name]: e.target.value } })
  }

  function closeEnglish() {
    setTexts({ ...texts, en: EMPTY_TEXT })
    setEnOpen(false)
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
        <h1>{t(id ? 'news.edit' : 'news.add')}</h1>
      </div>

      {error && <div className="error-message">{t(`errors.${error}`)}</div>}

      <form className="news-form" onSubmit={submit}>
        <div className="translations-section">
          <h2>{t('news.translations')}</h2>
          <TextBlock code="tr" value={texts.tr} onChange={(e) => changeText('tr', e)} required />
          {enOpen && <TextBlock code="en" value={texts.en} onChange={(e) => changeText('en', e)} required={enUsed} onRemove={closeEnglish} />}
          <AddLanguageButtons optionalLanguages={['en']} active={enOpen ? ['en'] : []} onAdd={() => setEnOpen(true)} />
        </div>

        <div className="category-section">
          <h2>{t('news.category')}</h2>
          <div className="form-group">
            <label htmlFor="news-category">{t('news.category')} *</label>
            <select id="news-category" name="categoryId" value={form.categoryId} onChange={change} required>
              <option value="" disabled>{t('news.pickCategory')}</option>
              {categories.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        <div className="category-section">
          <h2>{t('news.publishing')}</h2>
          <div className="form-group">
            <label htmlFor="news-status">{t('news.status')}</label>
            <select id="news-status" name="status" value={form.status} onChange={change}>
              <option value="DRAFT">{t('news.statuses.DRAFT')}</option>
              <option value="PUBLISHED">{t('news.statuses.PUBLISHED')}</option>
            </select>
          </div>
          {form.status === 'PUBLISHED' && (
            <div className="form-group">
              <label htmlFor="news-published-at">{t('news.publishedAt')}</label>
              <input id="news-published-at" type="datetime-local" name="publishedAt" value={form.publishedAt} onChange={change} />
              <span className="field-hint">{t('news.publishedAtHint')}</span>
            </div>
          )}
          {writers.data?.length > 0 && (
            <div className="form-group">
              <label htmlFor="news-writer">{t('writers.label')}</label>
              <select id="news-writer" name="writerId" value={form.writerId} onChange={change}>
                <option value="">{t('writers.none')}</option>
                {writers.data.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
              <span className="field-hint">{t('writers.hint')}</span>
            </div>
          )}
        </div>

        <div className="category-section">
          <h2>{t('news.photo')}</h2>
          <div className="form-group">
            <label htmlFor="news-image">{t('news.imageHint')}</label>
            <div className="image-upload-section">
              <ImageUpload id="news-image" onUploaded={(url) => setForm((f) => ({ ...f, imageUrl: url }))} />
              {form.imageUrl && (
                <div className="image-preview">
                  <img src={fileUrl(form.imageUrl)} alt="" />
                  <button type="button" className="btn-secondary" onClick={() => setForm({ ...form, imageUrl: '' })}>
                    {t('upload.remove')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={() => navigate('/news')} disabled={saving}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </div>
  )
}

// title, summary and text of one language
function TextBlock({ code, value, onChange, required, onRemove }) {
  const t = useT()
  return (
    <div className="translation-block">
      <div className="translation-block-header">
        <h3>{t(`languages.${code}`)}</h3>
        {onRemove && <RemoveLanguageButton langCode={code} onRemove={onRemove} />}
      </div>
      <div className="form-group">
        <label htmlFor={`title-${code}`}>{t('news.title')}{required ? ' *' : ''}</label>
        <input id={`title-${code}`} type="text" name="title" value={value.title} onChange={onChange} required={required} maxLength="200" />
      </div>
      <div className="form-group">
        <label htmlFor={`summary-${code}`}>{t('news.summary')}</label>
        <textarea id={`summary-${code}`} name="summary" value={value.summary} onChange={onChange} maxLength="500" rows="2" />
      </div>
      <div className="form-group">
        <label htmlFor={`content-${code}`}>{t('news.content')}{required ? ' *' : ''}</label>
        <textarea id={`content-${code}`} name="content" value={value.content} onChange={onChange} required={required} maxLength="20000" rows="10" />
        <span className="field-hint">{t('news.contentHint')}</span>
      </div>
    </div>
  )
}
