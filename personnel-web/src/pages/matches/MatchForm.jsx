import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../api/client'
import errorCode from '../../api/errorCode'
import { useCan, useLoad } from '../../hooks'
import useT from '../../i18n/useT'

const EMPTY = { homeTeamId: '', awayTeamId: '', kickoff: '', competition: '', stadium: '' }

export default function MatchForm() {
  const t = useT()
  const can = useCan()
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const teams = useLoad(() => api.get('/api/manage/teams').then((r) => r.data), [])
  const existing = useLoad(
    () => (id ? api.get(`/api/manage/matches/${id}`).then((r) => r.data) : Promise.resolve(null)),
    [id],
  )

  useEffect(() => {
    const m = existing.data
    if (!m) return
    setForm({
      homeTeamId: String(m.homeTeam.id),
      awayTeamId: String(m.awayTeam.id),
      // datetime-local wants "2026-12-22T20:00" without seconds
      kickoff: m.kickoff.slice(0, 16),
      competition: m.competition,
      stadium: m.stadium ?? '',
    })
  }, [existing.data])

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function submit(e) {
    e.preventDefault()
    if (form.homeTeamId === form.awayTeamId) {
      setError('SAME_TEAMS')
      return
    }
    setSaving(true)
    setError(null)
    const body = { ...form, homeTeamId: Number(form.homeTeamId), awayTeamId: Number(form.awayTeamId) }
    try {
      if (id) await api.put(`/api/manage/matches/${id}`, body)
      else await api.post('/api/manage/matches', body)
      navigate('/matches')
    } catch (err) {
      setError(errorCode(err))
      setSaving(false)
    }
  }

  if (existing.loading || teams.loading) return <p className="loading">{t('common.loading')}</p>
  const loadError = existing.error || teams.error
  if (loadError) return <p className="form-error" role="alert">{t(`errors.${loadError}`)}</p>

  return (
    <section>
      <header className="page-head">
        <h1>{t(id ? 'matches.edit' : 'matches.add')}</h1>
      </header>

      <form className="form form-card" onSubmit={submit}>
        {teams.data.length < 2 && (
          <p className="muted">
            {t('matches.needTeams')} {can('TEAMS_ADD') && <Link to="/teams/new">{t('teams.add')}</Link>}
          </p>
        )}
        <div className="form-row">
          <TeamSelect label={t('matches.home')} name="homeTeamId" value={form.homeTeamId} teams={teams.data} onChange={change} />
          <TeamSelect label={t('matches.away')} name="awayTeamId" value={form.awayTeamId} teams={teams.data} onChange={change} />
        </div>
        <label>
          {t('matches.kickoff')}
          <input type="datetime-local" name="kickoff" value={form.kickoff} onChange={change} required />
          <small className="muted">{t('matches.kickoffHint')}</small>
        </label>
        <div className="form-row">
          <label>
            {t('matches.competition')}
            <input name="competition" value={form.competition} onChange={change} required maxLength={100} placeholder="Süper Lig" />
          </label>
          <label>
            {t('matches.stadium')}
            <input name="stadium" value={form.stadium} onChange={change} maxLength={100} />
          </label>
        </div>

        {error && <p className="form-error" role="alert">{t(`errors.${error}`)}</p>}

        <div className="form-actions">
          <Link className="btn btn-ghost" to="/matches">{t('common.cancel')}</Link>
          <button className="btn" type="submit" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </section>
  )
}

function TeamSelect({ label, name, value, teams, onChange }) {
  const t = useT()
  return (
    <label>
      {label}
      <select name={name} value={value} onChange={onChange} required>
        <option value="" disabled>{t('matches.pickTeam')}</option>
        {teams.map((team) => (
          <option key={team.id} value={team.id}>{team.name}</option>
        ))}
      </select>
    </label>
  )
}
