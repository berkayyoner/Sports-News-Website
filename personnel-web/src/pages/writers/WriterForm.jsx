import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api, { fileUrl } from '../../api/client'
import errorCode from '../../api/errorCode'
import { useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ImageUpload from '../../components/ImageUpload/ImageUpload'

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
        <h1>{t(id ? 'writers.edit' : 'writers.add')}</h1>
      </div>

      {error && <div className="error-message">{t(`errors.${error}`)}</div>}

      <form className="team-form" onSubmit={submit}>
        <div className="form-group">
          <label htmlFor="writer-name">{t('writers.name')} *</label>
          <input id="writer-name" type="text" name="name" value={form.name} onChange={change} maxLength="100" required />
        </div>

        <div className="form-group">
          <label htmlFor="writer-bio">{t('writers.bio')}</label>
          <textarea id="writer-bio" name="bio" value={form.bio} onChange={change} maxLength="500" rows="3" />
        </div>

        <div className="form-group">
          <label htmlFor="writer-photo">{t('writers.photo')}</label>
          <div className="logo-upload-section">
            <ImageUpload id="writer-photo" onUploaded={(url) => setForm((f) => ({ ...f, photoUrl: url }))} />
            {form.photoUrl && (
              <div className="logo-preview">
                <img src={fileUrl(form.photoUrl)} alt="" />
                <button type="button" className="btn-secondary" onClick={() => setForm({ ...form, photoUrl: '' })}>
                  {t('upload.remove')}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={() => navigate('/writers')} disabled={saving}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </div>
  )
}
