import { useState } from 'react'
import { Link, Route, Routes, useSearchParams } from 'react-router-dom'
import api from '../../api/client'
import errorCode from '../../api/errorCode'
import { useCan, useFormatDate, useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog'
import Pagination from '../../components/Pagination/Pagination'
import SearchBar from '../../components/SearchBar/SearchBar'
import NewsForm from './NewsForm'

const PAGE_SIZE = 20
const MAX_PINNED = 3
const FILTERS = ['', 'PUBLISHED', 'DRAFT']

export default function NewsPage() {
  return (
    <Routes>
      <Route index element={<NewsList />} />
      <Route path="new" element={<NewsForm />} />
      <Route path=":id" element={<NewsForm />} />
    </Routes>
  )
}

function NewsList() {
  const t = useT()
  const can = useCan()
  const formatDate = useFormatDate()
  const [params, setParams] = useSearchParams()
  const status = params.get('status') || ''
  const page = Number(params.get('page')) || 0
  const [confirm, setConfirm] = useState(null)
  const [pinError, setPinError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  const list = useLoad(
    () => api.get('/api/manage/news', { params: { status: status || undefined, page, size: PAGE_SIZE } }).then((r) => r.data),
    [status, page],
  )
  const pinned = useLoad(() => api.get('/api/manage/news/pinned').then((r) => r.data), [])
  const pinnedIds = pinned.data?.map((n) => n.id) ?? []

  function go(next) {
    const p = new URLSearchParams()
    if (next.status) p.set('status', next.status)
    if (next.page) p.set('page', next.page)
    setParams(p)
  }

  // the API takes the whole pinned list in order, so every change sends all of it
  async function savePinned(ids) {
    setPinError(null)
    try {
      await api.put('/api/manage/news/pinned', { ids })
    } catch (e) {
      setPinError(errorCode(e))
    }
    pinned.reload()
    list.reload()
  }

  function move(index, by) {
    const ids = [...pinnedIds]
    ;[ids[index], ids[index + by]] = [ids[index + by], ids[index]]
    savePinned(ids)
  }

  function togglePin(row) {
    savePinned(pinnedIds.includes(row.id) ? pinnedIds.filter((id) => id !== row.id) : [...pinnedIds, row.id])
  }

  function askDelete(row) {
    setConfirm({
      message: t('news.confirmDelete').replace('{title}', row.title),
      run: async () => {
        await api.delete(`/api/manage/news/${row.id}`)
        list.reload()
        pinned.reload()
      },
    })
  }

  const rows = (list.data?.items ?? []).filter((row) => row.title.toLowerCase().includes(searchTerm.toLowerCase()))
  const showActions = can('NEWS_EDIT') || can('NEWS_DELETE')

  return (
    <div className="news-list-container">
      <div className="news-list-header">
        <h1>{t('sections.news')}</h1>
        {can('NEWS_ADD') && (
          <Link to="/news/new" className="btn-primary">{t('news.add')}</Link>
        )}
      </div>

      <div className="join-forms-toolbar">
        <label className="join-forms-filter" htmlFor="news-status">
          <span>{t('news.status')}</span>
          <select
            id="news-status"
            className="join-forms-select"
            value={status}
            onChange={(e) => go({ status: e.target.value })}
          >
            {FILTERS.map((f) => (
              <option key={f} value={f}>{t(`news.filters.${f || 'ALL'}`)}</option>
            ))}
          </select>
        </label>

        <div className="join-forms-actions">
          <div className="join-forms-search">
            <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder={t('search.news')} />
          </div>
        </div>
      </div>

      <section className="pinned-section">
        <h2>{t('news.pinned')} ({pinnedIds.length} / {MAX_PINNED})</h2>
        {pinned.data && pinned.data.length === 0 && <div className="empty-state">{t('news.noPinned')}</div>}
        {pinned.data && pinned.data.length > 0 && (
          <div className="pinned-list">
            {pinned.data.map((row, i) => (
              <div key={row.id} className="pinned-item">
                {can('NEWS_EDIT') && (
                  <div className="pinned-move">
                    <button
                      type="button"
                      className="btn-move"
                      onClick={() => move(i, -1)}
                      disabled={i === 0}
                      aria-label={t('news.moveUp')}
                      title={t('news.moveUp')}
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      className="btn-move"
                      onClick={() => move(i, 1)}
                      disabled={i === pinned.data.length - 1}
                      aria-label={t('news.moveDown')}
                      title={t('news.moveDown')}
                    >
                      ▼
                    </button>
                  </div>
                )}
                <div className="pinned-info">
                  <span className="pin-order">{t('news.slot')} {i + 1}</span>
                  <span className="pin-title">{row.title}</span>
                </div>
                {can('NEWS_EDIT') && (
                  <button className="btn-unpin" onClick={() => togglePin(row)}>{t('news.unpin')}</button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {pinError && <div className="error-message">{t(`errors.${pinError}`)}</div>}
      {list.error && <div className="error-message">{t(`errors.${list.error}`)}</div>}

      {list.loading && !list.data ? (
        <div className="loading">{t('common.loading')}</div>
      ) : rows.length === 0 ? (
        <div className="empty-state">{t('common.empty')}</div>
      ) : (
        <>
          <table className="news-table">
            <thead>
              <tr>
                <th>{t('news.title')}</th>
                <th>{t('news.category')}</th>
                <th>{t('news.updated')}</th>
                <th>{t('news.pinned')}</th>
                <th>{t('news.status')}</th>
                {showActions && <th>{t('common.actions')}</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const isPinned = pinnedIds.includes(row.id)
                const canPin = row.status === 'PUBLISHED' && (isPinned || pinnedIds.length < MAX_PINNED)
                return (
                  <tr key={row.id}>
                    <td>{row.title}</td>
                    <td>{row.category}</td>
                    <td>{formatDate(row.updatedAt)}</td>
                    <td>{isPinned ? t('news.yes') : t('news.no')}</td>
                    <td>
                      <span className={`news-status-badge ${row.status === 'PUBLISHED' ? 'news-status-approved' : 'news-status-pending_review'}`}>
                        {t(`news.statuses.${row.status}`)}
                      </span>
                    </td>
                    {showActions && (
                      <td className="actions">
                        {can('NEWS_EDIT') && (
                          <>
                            <button
                              className="action-btn"
                              onClick={() => togglePin(row)}
                              disabled={!canPin}
                              title={row.status !== 'PUBLISHED' ? t('errors.NEWS_NOT_PUBLISHED') : canPin || isPinned ? '' : t('errors.TOO_MANY_PINNED')}
                            >
                              {t(isPinned ? 'news.unpin' : 'news.pin')}
                            </button>
                            <Link to={`/news/${row.id}`} className="action-link">{t('common.edit')}</Link>
                          </>
                        )}
                        {can('NEWS_DELETE') && (
                          <button className="action-btn delete" onClick={() => askDelete(row)}>{t('common.delete')}</button>
                        )}
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
          <Pagination page={list.data.page} totalPages={list.data.totalPages} onPageChange={(p) => go({ status, page: p })} />
        </>
      )}

      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  )
}
