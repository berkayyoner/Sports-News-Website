import useT from '../../i18n/useT'

// page is zero based like the API, the label starts from 1
export default function Pagination({ page, totalPages, onPageChange }) {
  const t = useT()

  return (
    <div className="pagination-container">
      <button
        className="pagination-btn"
        onClick={() => page > 0 && onPageChange(page - 1)}
        disabled={page === 0}
        aria-label={t('common.previous')}
        title={t('common.previous')}
      >
        ← {t('pagination.previous')}
      </button>

      <span className="pagination-info">
        {totalPages > 0
          ? t('pagination.pageInfo').replace('{current}', page + 1).replace('{total}', totalPages)
          : t('pagination.noPages')}
      </span>

      <button
        className="pagination-btn"
        onClick={() => page < totalPages - 1 && onPageChange(page + 1)}
        disabled={page >= totalPages - 1}
        aria-label={t('common.next')}
        title={t('common.next')}
      >
        {t('pagination.next')} →
      </button>
    </div>
  )
}
