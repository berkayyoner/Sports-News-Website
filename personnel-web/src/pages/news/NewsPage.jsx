import { useState } from 'react'
import { Link, Route, Routes, useSearchParams } from 'react-router-dom'
import api from '../../api/client'
import errorCode from '../../api/errorCode'
import { useCan, useFormatDate, useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ConfirmDialog from '../../components/ConfirmDialog'
import Pager from '../../components/Pager'
import { ArrowDownIcon, ArrowUpIcon, EditIcon, PinIcon, PlusIcon, TrashIcon } from '../../components/Icons'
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

  return (
    <section>
      <header className="page-head">
        <h1>{t('sections.news')}</h1>
        {list.data && <span className="muted">{t('common.total').replace('{count}', list.data.totalItems)}</span>}
        {can('NEWS_ADD') && (
          <Link className="btn" to="new"><PlusIcon size={18} />{t('news.add')}</Link>
        )}
      </header>

      <div className="pinned-box">
        <h2><PinIcon size={18} />{t('news.pinned')} <span className="muted">{pinnedIds.length} / {MAX_PINNED}</span></h2>
        {pinned.data && pinned.data.length === 0 && <p className="muted">{t('news.noPinned')}</p>}
        {pinned.data && pinned.data.length > 0 && (
          <ol>
            {pinned.data.map((row, i) => (
              <li key={row.id}>
                <span>{row.title}</span>
                {can('NEWS_EDIT') && (
                  <span className="pinned-actions">
                    <button className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={t('news.moveUp')} title={t('news.moveUp')}>
                      <ArrowUpIcon size={16} />
                    </button>
                    <button className="icon-btn" onClick={() => move(i, 1)} disabled={i === pinned.data.length - 1} aria-label={t('news.moveDown')} title={t('news.moveDown')}>
                      <ArrowDownIcon size={16} />
                    </button>
                    <button className="icon-btn" onClick={() => togglePin(row)}>{t('news.unpin')}</button>
                  </span>
                )}
              </li>
            ))}
          </ol>
        )}
        {pinError && <p className="form-error" role="alert">{t(`errors.${pinError}`)}</p>}
      </div>

      <div className="tabs" role="tablist">
        {FILTERS.map((f) => (
          <button key={f} role="tab" aria-selected={status === f} className={status === f ? 'active' : ''} onClick={() => go({ status: f })}>
            {t(`news.filters.${f || 'ALL'}`)}
          </button>
        ))}
      </div>

      {list.loading && !list.data && <p className="loading">{t('common.loading')}</p>}
      {list.error && <p className="form-error" role="alert">{t(`errors.${list.error}`)}</p>}
      {list.data && list.data.items.length === 0 && <p className="empty">{t('common.empty')}</p>}

      {list.data && list.data.items.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{t('news.title')}</th>
                <th>{t('news.category')}</th>
                <th>{t('news.status')}</th>
                <th>{t('news.updated')}</th>
                <th aria-label={t('common.actions')} />
              </tr>
            </thead>
            <tbody>
              {list.data.items.map((row) => {
                const isPinned = pinnedIds.includes(row.id)
                const canPin = row.status === 'PUBLISHED' && (isPinned || pinnedIds.length < MAX_PINNED)
                return (
                  <tr key={row.id}>
                    <td className="news-title">
                      {isPinned && <PinIcon size={14} />}
                      {row.title}
                    </td>
                    <td>{row.category}</td>
                    <td>
                      <span className={row.status === 'PUBLISHED' ? 'badge badge-red' : 'badge'}>{t(`news.statuses.${row.status}`)}</span>
                    </td>
                    <td className="date">{formatDate(row.updatedAt)}</td>
                    <td className="actions">
                      {can('NEWS_EDIT') && (
                        <>
                          <button
                            className={isPinned ? 'icon-btn pinned' : 'icon-btn'}
                            onClick={() => togglePin(row)}
                            disabled={!canPin}
                            aria-pressed={isPinned}
                            aria-label={t(isPinned ? 'news.unpin' : 'news.pin')}
                            title={row.status !== 'PUBLISHED' ? t('errors.NEWS_NOT_PUBLISHED') : t(isPinned ? 'news.unpin' : canPin ? 'news.pin' : 'errors.TOO_MANY_PINNED')}
                          >
                            <PinIcon size={18} />
                          </button>
                          <Link className="icon-btn" to={String(row.id)} title={t('common.edit')} aria-label={t('common.edit')}>
                            <EditIcon size={18} />
                          </Link>
                        </>
                      )}
                      {can('NEWS_DELETE') && (
                        <button className="icon-btn" onClick={() => askDelete(row)} title={t('common.delete')} aria-label={t('common.delete')}>
                          <TrashIcon size={18} />
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {list.data && <Pager page={list.data.page} totalPages={list.data.totalPages} onChange={(p) => go({ status, page: p })} />}
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </section>
  )
}
