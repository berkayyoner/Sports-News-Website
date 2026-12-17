import { useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api from '../../api/client'
import { useCan, useLoad } from '../../hooks'
import { ACTIONS, AREAS, ownsAll } from '../../permissions'
import useT from '../../i18n/useT'
import ConfirmDialog from '../../components/ConfirmDialog'
import { EditIcon, PlusIcon, TrashIcon } from '../../components/Icons'
import GroupForm from './GroupForm'

export default function GroupsPage() {
  return (
    <Routes>
      <Route index element={<GroupList />} />
      <Route path="new" element={<GroupForm />} />
      <Route path=":id" element={<GroupForm />} />
    </Routes>
  )
}

function GroupList() {
  const t = useT()
  const can = useCan()
  const mine = useSelector((s) => s.auth.user.permissions)
  const [confirm, setConfirm] = useState(null)
  const { data, error, loading, reload } = useLoad(() => api.get('/api/manage/groups').then((r) => r.data), [])

  function askDelete(group) {
    setConfirm({
      message: t('groups.confirmDelete').replace('{name}', group.name),
      run: async () => {
        await api.delete(`/api/manage/groups/${group.id}`)
        reload()
      },
    })
  }

  return (
    <section>
      <header className="page-head">
        <h1>{t('sections.groups')}</h1>
        {can('GROUPS_ADD') && (
          <Link className="btn" to="new"><PlusIcon size={18} />{t('groups.add')}</Link>
        )}
      </header>

      {loading && <p className="loading">{t('common.loading')}</p>}
      {error && <p className="form-error" role="alert">{t(`errors.${error}`)}</p>}
      {data && data.length === 0 && <p className="empty">{t('common.empty')}</p>}

      {data && data.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{t('groups.name')}</th>
                <th>{t('groups.permissions')}</th>
                <th aria-label={t('common.actions')} />
              </tr>
            </thead>
            <tbody>
              {data.map((group) => {
                // the API refuses changes to groups with permissions you do not have
                const locked = !ownsAll(mine, group.permissions)
                return (
                  <tr key={group.id}>
                    <td><strong>{group.name}</strong></td>
                    <td><Summary permissions={group.permissions} /></td>
                    <td className="actions">
                      {can('GROUPS_EDIT') && (
                        locked
                          ? <button className="icon-btn" disabled title={t('groups.locked')} aria-label={t('common.edit')}><EditIcon size={18} /></button>
                          : <Link className="icon-btn" to={String(group.id)} title={t('common.edit')} aria-label={t('common.edit')}><EditIcon size={18} /></Link>
                      )}
                      {can('GROUPS_DELETE') && (
                        <button
                          className="icon-btn"
                          onClick={() => askDelete(group)}
                          disabled={locked}
                          title={locked ? t('groups.locked') : t('common.delete')}
                          aria-label={t('common.delete')}
                        >
                          <TrashIcon size={18} />
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </section>
  )
}

// "News: read, edit" for every area the group has something in
function Summary({ permissions }) {
  const t = useT()
  if (permissions.length === 0) return <span className="muted">{t('groups.none')}</span>
  return (
    <ul className="perm-summary">
      {AREAS.filter((area) => permissions.some((p) => p.startsWith(`${area}_`))).map((area) => (
        <li key={area}>
          <strong>{t(`permissions.areas.${area}`)}</strong>
          {': '}
          {ACTIONS.filter((a) => permissions.includes(`${area}_${a}`))
            .map((a) => t(`permissions.actions.${a}`))
            .join(', ')}
        </li>
      ))}
    </ul>
  )
}
