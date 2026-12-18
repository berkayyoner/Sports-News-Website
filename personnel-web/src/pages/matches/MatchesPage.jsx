import { useState } from 'react'
import { Link, Route, Routes, useSearchParams } from 'react-router-dom'
import api from '../../api/client'
import { useCan, useFormatDate, useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog'
import Pagination from '../../components/Pagination/Pagination'
import SearchBar from '../../components/SearchBar/SearchBar'
import MatchForm from './MatchForm'

const PAGE_SIZE = 20

export default function MatchesPage() {
  return (
    <Routes>
      <Route index element={<MatchList />} />
      <Route path="new" element={<MatchForm />} />
      <Route path=":id" element={<MatchForm />} />
    </Routes>
  )
}

function MatchList() {
  const t = useT()
  const can = useCan()
  const formatDate = useFormatDate()
  const [params, setParams] = useSearchParams()
  const past = params.get('past') === 'true'
  const page = Number(params.get('page')) || 0
  const [confirm, setConfirm] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const showActions = can('MATCHES_EDIT') || can('MATCHES_DELETE')

  const list = useLoad(
    () => api.get('/api/manage/matches', { params: { past, page, size: PAGE_SIZE } }).then((r) => r.data),
    [past, page],
  )

  function go(next) {
    const p = new URLSearchParams()
    if (next.past) p.set('past', 'true')
    if (next.page) p.set('page', next.page)
    setParams(p)
  }

  function askDelete(match) {
    setConfirm({
      message: t('matches.confirmDelete')
        .replace('{home}', match.homeTeam.name)
        .replace('{away}', match.awayTeam.name),
      run: async () => {
        await api.delete(`/api/manage/matches/${match.id}`)
        list.reload()
      },
    })
  }

  const term = searchTerm.toLowerCase()
  const matches = (list.data?.items ?? []).filter((m) =>
    [m.homeTeam.name, m.awayTeam.name, m.competition, m.stadium].some((text) => text?.toLowerCase().includes(term)),
  )

  return (
    <div className="calendar-list-container">
      <div className="calendar-list-header">
        <h1>{t('sections.matches')}</h1>
        {can('MATCHES_ADD') && (
          <Link to="/matches/new" className="btn-primary">{t('matches.add')}</Link>
        )}
      </div>

      <div className="join-forms-toolbar">
        <label className="join-forms-filter" htmlFor="match-period">
          <span>{t('matches.show')}</span>
          <select
            id="match-period"
            className="join-forms-select"
            value={String(past)}
            onChange={(e) => go({ past: e.target.value === 'true' })}
          >
            <option value="false">{t('matches.upcoming')}</option>
            <option value="true">{t('matches.past')}</option>
          </select>
        </label>

        <div className="join-forms-actions">
          <div className="join-forms-search">
            <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder={t('search.matches')} />
          </div>
        </div>
      </div>

      {list.error && <div className="error-message">{t(`errors.${list.error}`)}</div>}

      {list.loading && !list.data ? (
        <div className="loading">{t('common.loading')}</div>
      ) : matches.length === 0 ? (
        <div className="empty-state">{t('common.empty')}</div>
      ) : (
        <>
          <table className="calendar-table">
            <thead>
              <tr>
                <th>{t('matches.kickoff')}</th>
                <th>{t('matches.teams')}</th>
                <th>{t('matches.competition')}</th>
                <th>{t('matches.stadium')}</th>
                {showActions && <th>{t('common.actions')}</th>}
              </tr>
            </thead>
            <tbody>
              {matches.map((match) => (
                <tr key={match.id}>
                  <td>{formatDate(match.kickoff)}</td>
                  <td>{match.homeTeam.name} - {match.awayTeam.name}</td>
                  <td>{match.competition}</td>
                  <td>{match.stadium || '-'}</td>
                  {showActions && (
                    <td className="actions">
                      {can('MATCHES_EDIT') && (
                        <Link to={`/matches/${match.id}`} className="action-link">{t('common.edit')}</Link>
                      )}
                      {can('MATCHES_DELETE') && (
                        <button className="action-btn delete" onClick={() => askDelete(match)}>{t('common.delete')}</button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={list.data.page} totalPages={list.data.totalPages} onPageChange={(p) => go({ past, page: p })} />
        </>
      )}

      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  )
}
