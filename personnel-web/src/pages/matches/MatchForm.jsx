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

  if (existing.loading || teams.loading) {
    return (
      <div className="form-container">
        <div className="loading">{t('common.loading')}</div>
      </div>
    )
  }
  const loadError = existing.error || teams.error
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
        <h1>{t(id ? 'matches.edit' : 'matches.add')}</h1>
      </div>

      {error && <div className="error-message">{t(`errors.${error}`)}</div>}

      <form className="calendar-form" onSubmit={submit}>
        {teams.data.length < 2 && (
          <div className="info-text">
            {t('matches.needTeams')} {can('TEAMS_ADD') && <Link to="/teams/new">{t('teams.add')}</Link>}
          </div>
        )}

        <TeamSelect id="home-team" label={t('matches.home')} name="homeTeamId" value={form.homeTeamId} teams={teams.data} onChange={change} />
        <TeamSelect id="away-team" label={t('matches.away')} name="awayTeamId" value={form.awayTeamId} teams={teams.data} onChange={change} />

        <div className="form-group">
          <label htmlFor="kickoff">{t('matches.kickoff')} *</label>
          <input id="kickoff" type="datetime-local" name="kickoff" value={form.kickoff} onChange={change} required />
          <span className="field-hint">{t('matches.kickoffHint')}</span>
        </div>

        <div className="form-group">
          <label htmlFor="league">{t('matches.competition')} *</label>
          <input id="league" type="text" name="competition" value={form.competition} onChange={change} required maxLength="100" placeholder="Süper Lig" />
        </div>

        <div className="form-group">
          <label htmlFor="stadium">{t('matches.stadium')}</label>
          <input id="stadium" type="text" name="stadium" value={form.stadium} onChange={change} maxLength="100" />
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={() => navigate('/matches')} disabled={saving}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>{t('common.save')}</button>
        </div>
      </form>
    </div>
  )
}

function TeamSelect({ id, label, name, value, teams, onChange }) {
  const t = useT()
  return (
    <div className="form-group">
      <label htmlFor={id}>{label} *</label>
      <select id={id} name={name} value={value} onChange={onChange} required>
        <option value="" disabled>{t('matches.pickTeam')}</option>
        {teams.map((team) => (
          <option key={team.id} value={team.id}>{team.name}</option>
        ))}
      </select>
    </div>
  )
}
