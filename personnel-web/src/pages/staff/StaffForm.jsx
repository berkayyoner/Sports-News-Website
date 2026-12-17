import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import api from '../../api/client'
import errorCode from '../../api/errorCode'
import { loadMe } from '../../store/authSlice'
import { useLoad } from '../../hooks'
import { ownsAll } from '../../permissions'
import useT from '../../i18n/useT'

export default function StaffForm() {
  const t = useT()
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const me = useSelector((s) => s.auth.user)
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [groupIds, setGroupIds] = useState([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const existing = useLoad(
    () => (id ? api.get(`/api/manage/staff/${id}`).then((r) => r.data) : Promise.resolve(null)),
    [id],
  )
  const groups = useLoad(() => api.get('/api/manage/groups').then((r) => r.data), [])

  useEffect(() => {
    if (existing.data) {
      setForm({ fullName: existing.data.fullName, email: existing.data.email, password: '' })
      setGroupIds(existing.data.groups.map((g) => g.id))
    }
  }, [existing.data])

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function toggleGroup(groupId) {
    setGroupIds(groupIds.includes(groupId) ? groupIds.filter((g) => g !== groupId) : [...groupIds, groupId])
  }

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    // an empty password on edit keeps the old one
    const body = { ...form, password: form.password || null, groupIds }
    try {
      if (id) await api.put(`/api/manage/staff/${id}`, body)
      else await api.post('/api/manage/staff', body)
      // editing your own account can change your name or permissions
      if (Number(id) === me.id) dispatch(loadMe())
      navigate('/staff')
    } catch (err) {
      setError(errorCode(err))
      setSaving(false)
    }
  }

  const loadError = existing.error || groups.error
  if (existing.loading || groups.loading) return <p className="loading">{t('common.loading')}</p>
  if (loadError) return <p className="form-error" role="alert">{t(`errors.${loadError}`)}</p>

  return (
    <section>
      <header className="page-head">
        <h1>{t(id ? 'staff.edit' : 'staff.add')}</h1>
      </header>

      <form className="form form-card" onSubmit={submit}>
        <label>
          {t('users.name')}
          <input name="fullName" value={form.fullName} onChange={change} required maxLength={100} autoFocus />
        </label>
        <label>
          {t('users.email')}
          <input type="email" name="email" value={form.email} onChange={change} required maxLength={200} autoComplete="off" />
        </label>
        <label>
          {t('staff.password')}
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={change}
            required={!id}
            minLength={6}
            maxLength={100}
            autoComplete="new-password"
          />
          <small className="muted">{t(id ? 'staff.passwordKeep' : 'staff.passwordHint')}</small>
        </label>

        {existing.data?.superUser ? (
          <p className="muted">{t('staff.superUserHint')}</p>
        ) : (
          <fieldset>
            <legend>{t('staff.groups')}</legend>
            {groups.data.length === 0 && <p className="muted">{t('staff.noGroups')}</p>}
            <ul className="check-list">
              {groups.data.map((group) => {
                const allowed = ownsAll(me.permissions, group.permissions)
                return (
                  <li key={group.id}>
                    <label className={allowed ? 'check' : 'check disabled'} title={allowed ? '' : t('groups.locked')}>
                      <input
                        type="checkbox"
                        checked={groupIds.includes(group.id)}
                        onChange={() => toggleGroup(group.id)}
                        disabled={!allowed}
                      />
                      <span>{group.name}</span>
                      <small className="muted">{t('staff.permissionCount').replace('{count}', group.permissions.length)}</small>
                    </label>
                  </li>
                )
              })}
            </ul>
          </fieldset>
        )}

        {error && <p className="form-error" role="alert">{t(`errors.${error}`)}</p>}

        <div className="form-actions">
          <Link className="btn btn-ghost" to="/staff">{t('common.cancel')}</Link>
          <button className="btn" type="submit" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </section>
  )
}
