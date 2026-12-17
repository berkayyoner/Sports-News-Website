import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../api/client'
import errorCode from '../../api/errorCode'
import { useLoad } from '../../hooks'
import useT from '../../i18n/useT'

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
    }
  }, [existing.data])

  function change(e) {
    const next = { ...form, [e.target.name]: e.target.value }
    if (e.target.name === 'tr' && !slugTouched) next.slug = toSlug(e.target.value)
    if (e.target.name === 'slug') setSlugTouched(true)
    setForm(next)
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

  if (existing.loading) return <p className="loading">{t('common.loading')}</p>
  if (existing.error) return <p className="form-error" role="alert">{t(`errors.${existing.error}`)}</p>

  return (
    <section>
      <header className="page-head">
        <h1>{t(id ? 'categories.edit' : 'categories.add')}</h1>
      </header>

      <form className="form form-card" onSubmit={submit}>
        <label>
          {t('categories.nameTr')}
          <input name="tr" value={form.tr} onChange={change} required maxLength={60} autoFocus />
        </label>
        <label>
          {t('categories.nameEn')}
          <input name="en" value={form.en} onChange={change} maxLength={60} />
          <small className="muted">{t('categories.enHint')}</small>
        </label>
        <label>
          {t('categories.slug')}
          <input
            name="slug"
            value={form.slug}
            onChange={change}
            required
            maxLength={40}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            title={t('errors.INVALID_SLUG')}
          />
          <small className="muted">{t('categories.slugHint')}</small>
        </label>

        {error && <p className="form-error" role="alert">{t(`errors.${error}`)}</p>}

        <div className="form-actions">
          <Link className="btn btn-ghost" to="/categories">{t('common.cancel')}</Link>
          <button className="btn" type="submit" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </section>
  )
}
