import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api, { fileUrl } from '../../api/client'
import errorCode from '../../api/errorCode'
import { useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ImageUpload from '../../components/ImageUpload/ImageUpload'

export default function TeamForm() {
  const t = useT()
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', logoUrl: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const existing = useLoad(
    () => (id ? api.get(`/api/manage/teams/${id}`).then((r) => r.data) : Promise.resolve(null)),
    [id],
  )

  useEffect(() => {
    if (existing.data) setForm({ name: existing.data.name, logoUrl: existing.data.logoUrl ?? '' })
  }, [existing.data])

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      if (id) await api.put(`/api/manage/teams/${id}`, form)
      else await api.post('/api/manage/teams', form)
      navigate('/teams')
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
        <h1>{t(id ? 'teams.edit' : 'teams.add')}</h1>
      </div>

      {error && <div className="error-message">{t(`errors.${error}`)}</div>}

      <form className="team-form" onSubmit={submit}>
        <div className="form-group">
          <label htmlFor="team-name">{t('teams.name')} *</label>
          <input
            id="team-name"
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            maxLength="80"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="team-logo">{t('teams.logo')}</label>
          <div className="logo-upload-section">
            <ImageUpload id="team-logo" onUploaded={(url) => setForm((f) => ({ ...f, logoUrl: url }))} />
            {form.logoUrl && (
              <div className="logo-preview">
                <img src={fileUrl(form.logoUrl)} alt="" />
                <button type="button" className="btn-secondary" onClick={() => setForm({ ...form, logoUrl: '' })}>
                  {t('upload.remove')}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={() => navigate('/teams')} disabled={saving}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </div>
  )
}
