import formatDate from './formatDate'

const LOCALES = { tr: 'tr-TR', en: 'en-GB' }

const MINUTE = 60
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const WEEK = 7 * DAY
const MONTH = 30 * DAY
const YEAR = 365 * DAY

// largest unit first, so the first match is the coarsest one that fits
const UNITS = [
  { unit: 'year', seconds: YEAR },
  { unit: 'month', seconds: MONTH },
  { unit: 'week', seconds: WEEK },
  { unit: 'day', seconds: DAY },
  { unit: 'hour', seconds: HOUR },
  { unit: 'minute', seconds: MINUTE },
]

// "2 saat önce" / "2 hours ago"; the plain date for anything older than a year
export default function formatRelativeTime(value, lang, justNowLabel = '') {
  if (!value) return ''
  const time = new Date(value).getTime()
  if (Number.isNaN(time)) return ''

  const diff = Math.round((time - Date.now()) / 1000)
  if (Math.abs(diff) < MINUTE) return justNowLabel

  const match = UNITS.find(({ seconds }) => Math.abs(diff) >= seconds)
  const amount = Math.round(diff / match.seconds)
  if (match.unit === 'year' && Math.abs(amount) > 1) return formatDate(time, lang)

  return new Intl.RelativeTimeFormat(LOCALES[lang], { numeric: 'auto' }).format(amount, match.unit)
}
