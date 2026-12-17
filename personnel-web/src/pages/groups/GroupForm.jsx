import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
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

  if (existing.loading) return <p className="loading">{t('common.loading')}</p>
  if (existing.error) return <p className="form-error" role="alert">{t(`errors.${existing.error}`)}</p>

  return (
    <section>
      <header className="page-head">
        <h1>{t(id ? 'groups.edit' : 'groups.add')}</h1>
      </header>

      <form className="form form-card" onSubmit={submit}>
        <label>
          {t('groups.name')}
          <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} autoFocus />
        </label>

        <fieldset>
          <legend>{t('groups.permissions')}</legend>
          <p className="muted hint">{t('groups.onlyOwn')}</p>
          <div className="table-wrap">
            <table className="table perm-table">
              <thead>
                <tr>
                  <th />
                  {ACTIONS.map((a) => <th key={a}>{t(`permissions.actions.${a}`)}</th>)}
                </tr>
              </thead>
              <tbody>
                {AREAS.map((area) => (
                  <tr key={area}>
                    <th scope="row">{t(`permissions.areas.${area}`)}</th>
                    {ACTIONS.map((action) => {
                      const permission = `${area}_${action}`
                      if (!exists(permission)) return <td key={action} className="muted">-</td>
                      return (
                        <td key={action}>
                          <input
                            type="checkbox"
                            checked={chosen.includes(permission)}
                            onChange={() => toggle(area, action)}
                            disabled={!mine.includes(permission)}
                            aria-label={`${t(`permissions.areas.${area}`)}: ${t(`permissions.actions.${action}`)}`}
                          />
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </fieldset>

        {error && <p className="form-error" role="alert">{t(`errors.${error}`)}</p>}

        <div className="form-actions">
          <Link className="btn btn-ghost" to="/groups">{t('common.cancel')}</Link>
          <button className="btn" type="submit" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </section>
  )
}
