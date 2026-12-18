import { useSelector } from 'react-redux'
import useFetch from '../api/useFetch'
import useT from '../i18n/useT'
import formatDate from '../i18n/formatDate'
import { PinIcon } from './Icons'
import TeamLogo from './TeamLogo'

// The match being played or the closest one ahead. Kickoff comes as Istanbul time
// without a zone ("2026-12-22T20:00:00"), so it is shown as written.
export default function NextMatch() {
  const t = useT()
  const lang = useSelector((s) => s.settings.lang)
  const { data, error } = useFetch('/api/matches/next')

  if (error) return <div className="next-match"><p className="muted">{t(`errors.${error}`)}</p></div>
  // 204 comes back as an empty string
  if (data === '') return <div className="next-match"><p className="muted">{t('matches.none')}</p></div>
  if (!data) return <div className="next-match"><p className="muted">{t('common.loading')}</p></div>

  const day = data.kickoff.slice(0, 10)
  const live = new Date(data.kickoff) <= new Date()

  return (
    <article className="next-match">
      <h2>{t(live ? 'matches.live' : 'matches.next')}</h2>
      <div className="next-match-teams">
        <Team team={data.homeTeam} />
        <div className="next-match-time">
          <span>{formatDate(`${day}T00:00`, lang, { day: 'numeric', month: 'long', weekday: 'long' })}</span>
          <strong>{data.kickoff.slice(11, 16)}</strong>
        </div>
        <Team team={data.awayTeam} />
      </div>
      <p className="next-match-place">
        <span className="news-category">{data.competition}</span>
        {data.stadium && <span><PinIcon size={14} />{data.stadium}</span>}
      </p>
    </article>
  )
}

function Team({ team }) {
  return (
    <div className="next-match-team">
      <TeamLogo team={team} />
      <span>{team.name}</span>
    </div>
  )
}
