import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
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
  if (existing.loading || groups.loading) {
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
        <h1>{t(id ? 'staff.edit' : 'staff.add')}</h1>
      </div>

      {error && <div className="error-message">{t(`errors.${error}`)}</div>}

      <form className="personnel-form" onSubmit={submit}>
        <div className="form-group">
          <label htmlFor="fullName">{t('users.name')} *</label>
          <input id="fullName" type="text" name="fullName" value={form.fullName} onChange={change} required maxLength="100" />
        </div>

        <div className="form-group">
          <label htmlFor="email">{t('users.email')} *</label>
          <input id="email" type="email" name="email" value={form.email} onChange={change} required maxLength="200" autoComplete="off" />
        </div>

        <div className="form-group">
          <label htmlFor="password">{t(id ? 'staff.newPassword' : 'staff.password')}{id ? '' : ' *'}</label>
          <input
            id="password"
            type="password"
            name="password"
            value={form.password}
            onChange={change}
            required={!id}
            minLength="6"
            maxLength="100"
            autoComplete="new-password"
          />
          <span className="field-hint">{t(id ? 'staff.passwordKeep' : 'staff.passwordHint')}</span>
        </div>

        <div className="form-group">
          <label>{t('staff.groups')}</label>
          {existing.data?.superUser ? (
            <div className="no-groups">{t('staff.superUserHint')}</div>
          ) : groups.data.length === 0 ? (
            <div className="no-groups">{t('staff.noGroups')}</div>
          ) : (
            <div className="groups-list">
              {groups.data.map((group) => {
                const allowed = ownsAll(me.permissions, group.permissions)
                return (
                  <label key={group.id} className="group-checkbox checkbox-after" title={allowed ? '' : t('groups.locked')}>
                    <span>{group.name} ({t('staff.permissionCount').replace('{count}', group.permissions.length)})</span>
                    <input
                      type="checkbox"
                      checked={groupIds.includes(group.id)}
                      onChange={() => toggleGroup(group.id)}
                      disabled={!allowed}
                    />
                  </label>
                )
              })}
            </div>
          )}
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={() => navigate('/staff')} disabled={saving}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </div>
  )
}
