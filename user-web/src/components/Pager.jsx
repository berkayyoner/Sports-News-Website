import useT from '../i18n/useT'
import { ChevronLeftIcon, ChevronRightIcon } from './Icons'

// page is zero based, like in the API
export default function Pager({ page, totalPages, onChange }) {
  const t = useT()
  if (totalPages < 2) return null
  return (
    <nav className="pager" aria-label={t('pager.label')}>
      <button className="icon-btn" disabled={page === 0} onClick={() => onChange(page - 1)} aria-label={t('pager.previous')}>
        <ChevronLeftIcon />
      </button>
      <span>{page + 1} / {totalPages}</span>
      <button className="icon-btn" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)} aria-label={t('pager.next')}>
        <ChevronRightIcon />
      </button>
    </nav>
  )
}
