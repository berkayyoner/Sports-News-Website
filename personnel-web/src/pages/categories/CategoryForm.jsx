import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../api/client'
import errorCode from '../../api/errorCode'
import { useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import AddLanguageButtons, { RemoveLanguageButton } from '../../components/AddLanguageButtons/AddLanguageButtons'

export function nameIn(category, language) {
  return category.names.find((n) => n.language === language)?.name
}

// "Kadın Futbolu" -> "kadin-futbolu", the same rule the API checks the slug with
function toSlug(text) {
  return text
    .toLocaleLowerCase('tr')
    .replaceAll('ı', 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
}

export default function CategoryForm() {
  const t = useT()
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ tr: '', en: '', slug: '' })
  // the English name is optional, its box opens with a button
  const [enOpen, setEnOpen] = useState(false)
  // a new category follows the Turkish name until the slug is typed by hand
  const [slugTouched, setSlugTouched] = useState(Boolean(id))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const existing = useLoad(
    () => (id ? api.get(`/api/manage/categories/${id}`).then((r) => r.data) : Promise.resolve(null)),
    [id],
  )

  useEffect(() => {
    if (existing.data) {
      const c = existing.data
      setForm({ tr: nameIn(c, 'tr') ?? '', en: nameIn(c, 'en') ?? '', slug: c.slug })
      setEnOpen(Boolean(nameIn(c, 'en')))
    }
  }, [existing.data])

  function change(e) {
    const next = { ...form, [e.target.name]: e.target.value }
    if (e.target.name === 'tr' && !slugTouched) next.slug = toSlug(e.target.value)
    if (e.target.name === 'slug') setSlugTouched(true)
    setForm(next)
  }

  function closeEnglish() {
    setForm({ ...form, en: '' })
    setEnOpen(false)
  }

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const names = [{ language: 'tr', name: form.tr }]
    if (form.en.trim()) names.push({ language: 'en', name: form.en })
    try {
      const body = { slug: form.slug, names }
      if (id) await api.put(`/api/manage/categories/${id}`, body)
      else await api.post('/api/manage/categories', body)
      navigate('/categories')
    } catch (err) {
      setError(errorCode(err))
      setSaving(false)
    }
  }

  if (existing.loading) {
    return (
      <div className="form-container">
        <div className="loading">{t('common.loading')}</div>
      </div>
    )
  }

  if (existing.error) {
    return (
      <div className="form-container">
        <div className="error-message">{t(`errors.${existing.error}`)}</div>
      </div>
    )
  }

  return (
    <div className="form-container">
      <div className="form-header">
        <h1>{t(id ? 'categories.edit' : 'categories.add')}</h1>
      </div>

      {error && <div className="error-message">{t(`errors.${error}`)}</div>}

      <form className="category-form" onSubmit={submit}>
        <div className="translations-section">
          <h2>{t('categories.names')}</h2>
          <div className="translation-block">
            <div className="translation-block-header">
              <h3>{t('languages.tr')}</h3>
            </div>
            <div className="form-group">
              <label htmlFor="name-tr">{t('categories.name')} *</label>
              <input id="name-tr" type="text" name="tr" value={form.tr} onChange={change} required maxLength="60" />
            </div>
          </div>
          {enOpen && (
            <div className="translation-block">
              <div className="translation-block-header">
                <h3>{t('languages.en')}</h3>
                <RemoveLanguageButton langCode="en" onRemove={closeEnglish} />
              </div>
              <div className="form-group">
                <label htmlFor="name-en">{t('categories.name')}</label>
                <input id="name-en" type="text" name="en" value={form.en} onChange={change} maxLength="60" />
                <span className="field-hint">{t('categories.enHint')}</span>
              </div>
            </div>
          )}
          <AddLanguageButtons optionalLanguages={['en']} active={enOpen ? ['en'] : []} onAdd={() => setEnOpen(true)} />
        </div>

        <div className="form-group">
          <label htmlFor="category-slug">{t('categories.slug')} *</label>
          <input
            id="category-slug"
            type="text"
            name="slug"
            value={form.slug}
            onChange={change}
            required
            maxLength="40"
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            title={t('errors.INVALID_SLUG')}
          />
          <span className="field-hint">{t('categories.slugHint')}</span>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={() => navigate('/categories')} disabled={saving}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </div>
  )
}
