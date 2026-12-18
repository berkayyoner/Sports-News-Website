import { useState } from 'react'
import { Link, Route, Routes, useSearchParams } from 'react-router-dom'
import api from '../../api/client'
import { useCan, useFormatDate, useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ConfirmDialog from '../../components/ConfirmDialog'
import Pager from '../../components/Pager'
import TeamLogo from '../../components/TeamLogo'
import { EditIcon, PlusIcon, TrashIcon } from '../../components/Icons'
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

  return (
    <section>
      <header className="page-head">
        <h1>{t('sections.matches')}</h1>
        {list.data && <span className="muted">{t('common.total').replace('{count}', list.data.totalItems)}</span>}
        {can('MATCHES_ADD') && (
          <Link className="btn" to="new"><PlusIcon size={18} />{t('matches.add')}</Link>
        )}
      </header>

      <div className="tabs" role="tablist">
        {[false, true].map((p) => (
          <button key={String(p)} role="tab" aria-selected={past === p} className={past === p ? 'active' : ''} onClick={() => go({ past: p })}>
            {t(p ? 'matches.past' : 'matches.upcoming')}
          </button>
        ))}
      </div>

      {list.loading && !list.data && <p className="loading">{t('common.loading')}</p>}
      {list.error && <p className="form-error" role="alert">{t(`errors.${list.error}`)}</p>}
      {list.data && list.data.items.length === 0 && <p className="empty">{t('common.empty')}</p>}

      {list.data && list.data.items.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{t('matches.kickoff')}</th>
                <th>{t('matches.teams')}</th>
                <th>{t('matches.competition')}</th>
                <th>{t('matches.stadium')}</th>
                {showActions && <th aria-label={t('common.actions')} />}
              </tr>
            </thead>
            <tbody>
              {list.data.items.map((match) => (
                <tr key={match.id}>
                  <td className="date">{formatDate(match.kickoff)}</td>
                  <td>
                    <span className="team-cell">
                      <TeamLogo team={match.homeTeam} size={24} />
                      <strong>{match.homeTeam.name}</strong>
                      <span className="muted">-</span>
                      <strong>{match.awayTeam.name}</strong>
                      <TeamLogo team={match.awayTeam} size={24} />
                    </span>
                  </td>
                  <td>{match.competition}</td>
                  <td>{match.stadium ?? <span className="muted">-</span>}</td>
                  {showActions && (
                    <td className="actions">
                      {can('MATCHES_EDIT') && (
                        <Link className="icon-btn" to={String(match.id)} title={t('common.edit')} aria-label={t('common.edit')}>
                          <EditIcon size={18} />
                        </Link>
                      )}
                      {can('MATCHES_DELETE') && (
                        <button className="icon-btn" onClick={() => askDelete(match)} title={t('common.delete')} aria-label={t('common.delete')}>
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

      {list.data && <Pager page={list.data.page} totalPages={list.data.totalPages} onChange={(p) => go({ past, page: p })} />}
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </section>
  )
}
