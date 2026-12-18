import { useState } from 'react'
import { useSelector } from 'react-redux'
import useFetch from '../api/useFetch'
import useT from '../i18n/useT'
import formatDate from '../i18n/formatDate'
import { ChevronLeftIcon, ChevronRightIcon } from './Icons'

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

// Month grid starting on Monday. Match days are red, hovering or focusing one shows its matches.
export default function MatchCalendar() {
  const t = useT()
  const lang = useSelector((s) => s.settings.lang)
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const key = monthKey(month)
  const { data } = useFetch(`/api/matches?month=${key}`)

  const byDay = {}
  // the list may still belong to the previous month while the new one loads
  data?.filter((m) => m.kickoff.startsWith(key)).forEach((m) => {
    const day = Number(m.kickoff.slice(8, 10))
    ;(byDay[day] ??= []).push(m)
  })

  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const blanks = (month.getDay() + 6) % 7
  const today = new Date()
  const isThisMonth = monthKey(today) === key

  // weekday names from the locale, starting with a known Monday
  const weekdays = Array.from({ length: 7 }, (_, i) => formatDate(new Date(2024, 0, 1 + i), lang, { weekday: 'short' }))

  function shift(by) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1))
  }

  return (
    <div className="calendar">
      <header className="calendar-head">
        <button className="icon-btn" onClick={() => shift(-1)} aria-label={t('matches.prevMonth')}>
          <ChevronLeftIcon size={18} />
        </button>
        <h2>{formatDate(month, lang, { month: 'long', year: 'numeric' })}</h2>
        <button className="icon-btn" onClick={() => shift(1)} aria-label={t('matches.nextMonth')}>
          <ChevronRightIcon size={18} />
        </button>
      </header>

      <div className="calendar-grid">
        {weekdays.map((w) => <span key={w} className="calendar-weekday">{w}</span>)}
        {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1
          const matches = byDay[day]
          const classes = ['calendar-day']
          if (matches) classes.push('has-match')
          if (isThisMonth && day === today.getDate()) classes.push('today')
          if (!matches) return <span key={day} className={classes.join(' ')}>{day}</span>

          const date = new Date(month.getFullYear(), month.getMonth(), day)
          return (
            <button key={day} className={classes.join(' ')} aria-describedby={`day-${day}`}>
              {day}
              <span className="calendar-popup" role="tooltip" id={`day-${day}`}>
                <strong>{formatDate(date, lang, { day: 'numeric', month: 'long', weekday: 'long' })}</strong>
                {matches.map((m) => (
                  <span key={m.id} className="calendar-match">
                    <span>{m.kickoff.slice(11, 16)} · {m.homeTeam.name} - {m.awayTeam.name}</span>
                    <small>{[m.competition, m.stadium].filter(Boolean).join(' · ')}</small>
                  </span>
                ))}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
