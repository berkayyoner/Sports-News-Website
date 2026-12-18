import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../api/client'
import errorCode from '../../api/errorCode'
import { useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import Avatar from '../../components/Avatar'
import ImageUpload from '../../components/ImageUpload'

export default function WriterForm() {
  const t = useT()
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', bio: '', photoUrl: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const existing = useLoad(
    () => (id ? api.get(`/api/manage/writers/${id}`).then((r) => r.data) : Promise.resolve(null)),
    [id],
  )

  useEffect(() => {
    const w = existing.data
    if (w) setForm({ name: w.name, bio: w.bio ?? '', photoUrl: w.photoUrl ?? '' })
  }, [existing.data])

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      if (id) await api.put(`/api/manage/writers/${id}`, form)
      else await api.post('/api/manage/writers', form)
      navigate('/writers')
    } catch (err) {
      setError(errorCode(err))
      setSaving(false)
    }
  }

  if (existing.loading) return <p className="loading">{t('common.loading')}</p>
  if (existing.error) return <p className="form-error" role="alert">{t(`errors.${existing.error}`)}</p>

  return (
    <section>
      <header className="page-head"><h1>{t(id ? 'writers.edit' : 'writers.add')}</h1></header>

      <form className="form form-card" onSubmit={submit}>
        <label>
          {t('writers.name')}
          <input name="name" value={form.name} onChange={change} required maxLength={100} autoFocus />
        </label>
        <label>
          {t('writers.bio')}
          <textarea name="bio" value={form.bio} onChange={change} maxLength={500} rows={3} />
        </label>
        <div className="logo-field">
          <Avatar name={form.name || '?'} photoUrl={form.photoUrl} size={56} />
          <ImageUpload onUploaded={(url) => setForm((f) => ({ ...f, photoUrl: url }))} />
          {form.photoUrl && (
            <button type="button" className="btn btn-ghost" onClick={() => setForm({ ...form, photoUrl: '' })}>{t('upload.remove')}</button>
          )}
        </div>

        {error && <p className="form-error" role="alert">{t(`errors.${error}`)}</p>}

        <div className="form-actions">
          <Link className="btn btn-ghost" to="/writers">{t('common.cancel')}</Link>
          <button className="btn" type="submit" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </section>
  )
}
