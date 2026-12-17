import useT from '../i18n/useT'
import { ChevronLeftIcon, ChevronRightIcon } from './Icons'

// page is zero based like the API, the label starts from 1
export default function Pager({ page, totalPages, onChange }) {
  const t = useT()
  if (totalPages <= 1) return null
  return (
    <nav className="pager" aria-label={t('common.pages')}>
      <button className="icon-btn" onClick={() => onChange(page - 1)} disabled={page === 0} aria-label={t('common.previous')}>
        <ChevronLeftIcon size={18} />
      </button>
      <span>{page + 1} / {totalPages}</span>
      <button className="icon-btn" onClick={() => onChange(page + 1)} disabled={page >= totalPages - 1} aria-label={t('common.next')}>
        <ChevronRightIcon size={18} />
      </button>
    </nav>
  )
}
