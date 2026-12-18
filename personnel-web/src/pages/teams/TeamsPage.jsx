import { useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import api from '../../api/client'
import { useCan, useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ConfirmDialog from '../../components/ConfirmDialog'
import TeamLogo from '../../components/TeamLogo'
import { EditIcon, PlusIcon, TrashIcon } from '../../components/Icons'
import TeamForm from './TeamForm'

export default function TeamsPage() {
  return (
    <Routes>
      <Route index element={<TeamList />} />
      <Route path="new" element={<TeamForm />} />
      <Route path=":id" element={<TeamForm />} />
    </Routes>
  )
}

function TeamList() {
  const t = useT()
  const can = useCan()
  const [confirm, setConfirm] = useState(null)
  const { data, error, loading, reload } = useLoad(() => api.get('/api/manage/teams').then((r) => r.data), [])
  const showActions = can('TEAMS_EDIT') || can('TEAMS_DELETE')

  function askDelete(team) {
    setConfirm({
      message: t('teams.confirmDelete').replace('{name}', team.name),
      run: async () => {
        await api.delete(`/api/manage/teams/${team.id}`)
        reload()
      },
    })
  }

  return (
    <section>
      <header className="page-head">
        <h1>{t('sections.teams')}</h1>
        {can('TEAMS_ADD') && (
          <Link className="btn" to="new"><PlusIcon size={18} />{t('teams.add')}</Link>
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
                <th>{t('teams.name')}</th>
                {showActions && <th aria-label={t('common.actions')} />}
              </tr>
            </thead>
            <tbody>
              {data.map((team) => (
                <tr key={team.id}>
                  <td>
                    <span className="team-cell"><TeamLogo team={team} /><strong>{team.name}</strong></span>
                  </td>
                  {showActions && (
                    <td className="actions">
                      {can('TEAMS_EDIT') && (
                        <Link className="icon-btn" to={String(team.id)} title={t('common.edit')} aria-label={t('common.edit')}>
                          <EditIcon size={18} />
                        </Link>
                      )}
                      {can('TEAMS_DELETE') && (
                        <button className="icon-btn" onClick={() => askDelete(team)} title={t('common.delete')} aria-label={t('common.delete')}>
                          <TrashIcon size={18} />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </section>
  )
}
