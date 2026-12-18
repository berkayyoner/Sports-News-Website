import { useState } from 'react'
import { useSelector } from 'react-redux'
import useFetch from '../api/useFetch'
import useT from '../i18n/useT'
import formatDate from '../i18n/formatDate'
import TeamLogo from '../components/TeamLogo'
import { ChevronLeftIcon, ChevronRightIcon, PinIcon } from '../components/Icons'

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

// Every match of one month, day by day.
export default function EventsPage() {
  const t = useT()
  const lang = useSelector((s) => s.settings.lang)
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const key = monthKey(month)
  const { data, error } = useFetch(`/api/matches?month=${key}`)

  // the list may still belong to the previous month while the new one loads
  const matches = data?.filter((m) => m.kickoff.startsWith(key))
  const days = []
  matches?.forEach((m) => {
    const day = m.kickoff.slice(0, 10)
    const last = days[days.length - 1]
    if (last?.day === day) last.matches.push(m)
    else days.push({ day, matches: [m] })
  })

  function shift(by) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1))
  }

  return (
    <section>
      <h1 className="search-title">{t('events.title')}</h1>

      <div className="month-switch">
        <button className="icon-btn" onClick={() => shift(-1)} aria-label={t('matches.prevMonth')}>
          <ChevronLeftIcon size={18} />
        </button>
        <h2>{formatDate(month, lang, { month: 'long', year: 'numeric' })}</h2>
        <button className="icon-btn" onClick={() => shift(1)} aria-label={t('matches.nextMonth')}>
          <ChevronRightIcon size={18} />
        </button>
      </div>

      {error && <p className="form-error">{t(`errors.${error}`)}</p>}
      {!error && !data && <p className="loading">{t('common.loading')}</p>}
      {matches?.length === 0 && <p className="loading">{t('matches.none')}</p>}

      {days.map(({ day, matches: list }) => (
        <div key={day} className="event-day">
          <h3>{formatDate(`${day}T00:00`, lang, { day: 'numeric', month: 'long', weekday: 'long' })}</h3>
          <ul>
            {list.map((m) => (
              <li key={m.id} className="event-row">
                <time>{m.kickoff.slice(11, 16)}</time>
                <div className="event-teams">
                  <span className="event-team"><TeamLogo team={m.homeTeam} size={32} />{m.homeTeam.name}</span>
                  <span className="event-vs">vs</span>
                  <span className="event-team"><TeamLogo team={m.awayTeam} size={32} />{m.awayTeam.name}</span>
                </div>
                <p className="event-place">
                  <span className="news-category">{m.competition}</span>
                  {m.stadium && <span><PinIcon size={14} />{m.stadium}</span>}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
