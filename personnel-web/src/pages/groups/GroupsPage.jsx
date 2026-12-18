import { useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api from '../../api/client'
import { useCan, useLoad } from '../../hooks'
import { ACTIONS, AREAS, ownsAll } from '../../permissions'
import useT from '../../i18n/useT'
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog'
import SearchBar from '../../components/SearchBar/SearchBar'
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
  const [searchTerm, setSearchTerm] = useState('')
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

  const groups = (data ?? []).filter((g) => g.name.toLowerCase().includes(searchTerm.toLowerCase()))
  const showActions = can('GROUPS_EDIT') || can('GROUPS_DELETE')

  return (
    <div className="group-list-container">
      <div className="group-list-header">
        <h1>{t('sections.groups')}</h1>
        {can('GROUPS_ADD') && (
          <Link to="/groups/new" className="btn-primary">{t('groups.add')}</Link>
        )}
      </div>
      <div className="list-toolbar">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder={t('search.groups')} />
      </div>

      {error && <div className="error-message">{t(`errors.${error}`)}</div>}

      {loading ? (
        <div className="loading">{t('common.loading')}</div>
      ) : groups.length === 0 ? (
        <div className="empty-state">{t('common.empty')}</div>
      ) : (
        <table className="group-table">
          <thead>
            <tr>
              <th>{t('groups.name')}</th>
              <th>{t('groups.permissions')}</th>
              {showActions && <th>{t('common.actions')}</th>}
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => {
              // the API refuses changes to groups with permissions you do not have
              const locked = !ownsAll(mine, group.permissions)
              return (
                <tr key={group.id}>
                  <td>{group.name}</td>
                  <td><Summary permissions={group.permissions} /></td>
                  {showActions && (
                    <td className="actions">
                      {can('GROUPS_EDIT') &&
                        (locked ? (
                          <button className="action-btn disabled" disabled title={t('groups.locked')}>{t('common.edit')}</button>
                        ) : (
                          <Link to={`/groups/${group.id}`} className="action-link">{t('common.edit')}</Link>
                        ))}
                      {can('GROUPS_DELETE') && (
                        <button
                          className={`action-btn delete ${locked ? 'disabled' : ''}`}
                          onClick={() => askDelete(group)}
                          disabled={locked}
                          title={locked ? t('groups.locked') : ''}
                        >
                          {t('common.delete')}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  )
}

// "News: read, edit" for every area the group has something in
function Summary({ permissions }) {
  const t = useT()
  if (permissions.length === 0) return <span>{t('groups.none')}</span>
  return (
    <div>
      {AREAS.filter((area) => permissions.some((p) => p.startsWith(`${area}_`))).map((area) => (
        <div key={area}>
          <strong>{t(`permissions.areas.${area}`)}</strong>
          {': '}
          {ACTIONS.filter((a) => permissions.includes(`${area}_${a}`))
            .map((a) => t(`permissions.actions.${a}`))
            .join(', ')}
        </div>
      ))}
    </div>
  )
}
