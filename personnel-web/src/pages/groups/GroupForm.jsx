import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import api from '../../api/client'
import errorCode from '../../api/errorCode'
import { loadMe } from '../../store/authSlice'
import { useLoad } from '../../hooks'
import { ACTIONS, AREAS, exists } from '../../permissions'
import useT from '../../i18n/useT'

export default function GroupForm() {
  const t = useT()
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const mine = useSelector((s) => s.auth.user.permissions)
  const [name, setName] = useState('')
  const [chosen, setChosen] = useState([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const existing = useLoad(
    () => (id ? api.get(`/api/manage/groups/${id}`).then((r) => r.data) : Promise.resolve(null)),
    [id],
  )

  useEffect(() => {
    if (existing.data) {
      setName(existing.data.name)
      setChosen(existing.data.permissions)
    }
  }, [existing.data])

  // Writing, editing or deleting without reading makes no sense, so those tick "read" too,
  // and taking away "read" takes the rest of the row with it.
  function toggle(area, action) {
    const permission = `${area}_${action}`
    if (chosen.includes(permission)) {
      const drop = action === 'READ' ? ACTIONS.map((a) => `${area}_${a}`) : [permission]
      setChosen(chosen.filter((p) => !drop.includes(p)))
    } else {
      const add = [permission, `${area}_READ`].filter((p) => !chosen.includes(p) && mine.includes(p))
      setChosen([...new Set([...chosen, ...add])])
    }
  }

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const body = { name, permissions: chosen }
      if (id) await api.put(`/api/manage/groups/${id}`, body)
      else await api.post('/api/manage/groups', body)
      // the signed-in staff member may be in this group
      if (id) dispatch(loadMe())
      navigate('/groups')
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
        <h1>{t(id ? 'groups.edit' : 'groups.add')}</h1>
      </div>

      {error && <div className="error-message">{t(`errors.${error}`)}</div>}

      <form className="group-form" onSubmit={submit}>
        <div className="form-group">
          <label htmlFor="name">{t('groups.name')} *</label>
          <input id="name" type="text" name="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength="60" />
        </div>

        <div className="permissions-section">
          <div className="section-header">
            <h3>{t('groups.permissions')}</h3>
          </div>
          <span className="info-text">{t('groups.onlyOwn')}</span>

          <div className="permissions-list">
            {AREAS.map((area) => (
              <div key={area} className="permission-row">
                <div className="resource-field">
                  <label>{t(`permissions.areas.${area}`)}</label>
                </div>

                <div className="actions-field">
                  {ACTIONS.filter((action) => exists(`${area}_${action}`)).map((action) => {
                    const permission = `${area}_${action}`
                    return (
                      <label key={action} className="action-checkbox">
                        <span>{t(`permissions.actions.${action}`)}</span>
                        <input
                          type="checkbox"
                          checked={chosen.includes(permission)}
                          onChange={() => toggle(area, action)}
                          disabled={!mine.includes(permission)}
                        />
                      </label>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={() => navigate('/groups')} disabled={saving}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </div>
  )
}
