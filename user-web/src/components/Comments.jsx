import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import api from '../api/client'
import errorCode from '../api/errorCode'
import useFetch from '../api/useFetch'
import { logout } from '../store/authSlice'
import useT from '../i18n/useT'
import formatDate from '../i18n/formatDate'
import Avatar from './Avatar'
import Pager from './Pager'
import { TrashIcon } from './Icons'

const PAGE_SIZE = 10
const TEXT_LIMIT = 1000

export default function Comments({ newsId }) {
  const t = useT()
  const dispatch = useDispatch()
  const location = useLocation()
  const lang = useSelector((s) => s.settings.lang)
  const me = useSelector((s) => s.auth.user)
  const [page, setPage] = useState(0)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const url = `/api/news/${newsId}/comments`
  const { data, error: loadError, reload } = useFetch(`${url}?page=${page}&size=${PAGE_SIZE}`)

  async function run(request) {
    setError(null)
    setBusy(true)
    try {
      await request()
      return true
    } catch (e) {
      const code = errorCode(e)
      if (code === 'SESSION_EXPIRED') dispatch(logout())
      setError(code)
      return false
    } finally {
      setBusy(false)
    }
  }

  async function send(e) {
    e.preventDefault()
    if (!text.trim()) return
    if (!(await run(() => api.post(url, { text })))) return
    setText('')
    // newest comments come first, so ours is on the first page
    setPage(0)
    reload()
  }

  async function remove(id) {
    if (!window.confirm(t('comments.confirmDelete'))) return
    if (!(await run(() => api.delete(`${url}/${id}`)))) return
    // the last comment of a page is gone, step back instead of showing an empty page
    if (data.items.length === 1 && page > 0) setPage(page - 1)
    else reload()
  }

  return (
    <section className="comments">
      <h2>{t('comments.title')}{data && ` (${data.totalItems})`}</h2>

      {me ? (
        <form className="form comment-form" onSubmit={send}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('comments.placeholder')}
            aria-label={t('comments.placeholder')}
            maxLength={TEXT_LIMIT}
            rows={3}
            required
          />
          <div className="comment-form-end">
            <small className="counter">{text.length} / {TEXT_LIMIT}</small>
            <button className="btn" type="submit" disabled={busy || !text.trim()}>{t('comments.send')}</button>
          </div>
        </form>
      ) : (
        <p className="comment-login">
          {t('comments.loginHint')}
          <Link className="btn" to="/login" state={{ from: location.pathname }}>{t('nav.login')}</Link>
        </p>
      )}

      {(error || loadError) && <p className="form-error">{t(`errors.${error || loadError}`)}</p>}
      {data?.totalItems === 0 && <p className="comments-empty">{t('comments.empty')}</p>}

      <ul className="comment-list">
        {data?.items.map(({ id, author, createdAt, text: body }) => (
          <li key={id}>
            <Avatar name={author.fullName} photoUrl={author.photoUrl} size={40} />
            <div className="comment-body">
              <p className="comment-head">
                <Link to={`/profile/${author.id}`}>{author.fullName}</Link>
                <time dateTime={createdAt}>{formatDate(createdAt, lang)}</time>
              </p>
              <p className="comment-text">{body}</p>
            </div>
            {me?.id === author.id && (
              <button className="icon-btn" onClick={() => remove(id)} disabled={busy} aria-label={t('comments.delete')} title={t('comments.delete')}>
                <TrashIcon size={18} />
              </button>
            )}
          </li>
        ))}
      </ul>

      {data && <Pager page={page} totalPages={data.totalPages} onChange={setPage} />}
    </section>
  )
}
