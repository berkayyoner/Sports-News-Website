import { useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import api, { fileUrl } from '../../api/client'
import { useCan, useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog'
import SearchBar from '../../components/SearchBar/SearchBar'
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
  const [searchTerm, setSearchTerm] = useState('')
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

  const teams = (data ?? []).filter((team) => team.name.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    <div className="team-list-container">
      <div className="team-list-header">
        <h1>{t('sections.teams')}</h1>
        {can('TEAMS_ADD') && (
          <Link to="/teams/new" className="btn-primary">{t('teams.add')}</Link>
        )}
      </div>
      <div className="list-toolbar">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder={t('search.teams')} />
      </div>

      {error && <div className="error-message">{t(`errors.${error}`)}</div>}

      {loading ? (
        <div className="loading">{t('common.loading')}</div>
      ) : teams.length === 0 ? (
        <div className="empty-state">{t('common.empty')}</div>
      ) : (
        <table className="team-table">
          <thead>
            <tr>
              <th>{t('teams.logo')}</th>
              <th>{t('teams.name')}</th>
              {showActions && <th>{t('common.actions')}</th>}
            </tr>
          </thead>
          <tbody>
            {teams.map((team) => (
              <tr key={team.id}>
                <td>
                  {team.logoUrl ? (
                    <img src={fileUrl(team.logoUrl)} alt={team.name} className="team-logo-thumbnail" />
                  ) : (
                    '-'
                  )}
                </td>
                <td>
                  <div>{team.name}</div>
                </td>
                {showActions && (
                  <td className="actions">
                    {can('TEAMS_EDIT') && (
                      <Link to={`/teams/${team.id}`} className="action-link">{t('common.edit')}</Link>
                    )}
                    {can('TEAMS_DELETE') && (
                      <button className="action-btn delete" onClick={() => askDelete(team)}>{t('common.delete')}</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  )
}
