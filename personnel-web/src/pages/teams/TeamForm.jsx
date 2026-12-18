import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../api/client'
import errorCode from '../../api/errorCode'
import { useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import TeamLogo from '../../components/TeamLogo'
import ImageUpload from '../../components/ImageUpload'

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

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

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

  if (existing.loading) return <p className="loading">{t('common.loading')}</p>
  if (existing.error) return <p className="form-error" role="alert">{t(`errors.${existing.error}`)}</p>

  return (
    <section>
      <header className="page-head">
        <h1>{t(id ? 'teams.edit' : 'teams.add')}</h1>
      </header>

      <form className="form form-card" onSubmit={submit}>
        <label>
          {t('teams.name')}
          <input name="name" value={form.name} onChange={change} required maxLength={80} autoFocus />
        </label>
        <label>
          {t('teams.logoUrl')}
          <span className="logo-field">
            {/* key resets the broken state when the address changes */}
            <TeamLogo key={form.logoUrl} team={form} size={44} />
            <input type="text" name="logoUrl" value={form.logoUrl} onChange={change} maxLength={500} placeholder="https://" />
            <ImageUpload onUploaded={(url) => setForm((f) => ({ ...f, logoUrl: url }))} />
          </span>
          <small className="muted">{t('teams.logoHint')}</small>
        </label>

        {error && <p className="form-error" role="alert">{t(`errors.${error}`)}</p>}

        <div className="form-actions">
          <Link className="btn btn-ghost" to="/teams">{t('common.cancel')}</Link>
          <button className="btn" type="submit" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </section>
  )
}
