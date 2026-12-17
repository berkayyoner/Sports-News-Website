import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../api/client'
import errorCode from '../api/errorCode'
import { useCan, useFormatDate, useLoad } from '../hooks'
import useT from '../i18n/useT'
import Avatar from '../components/Avatar'
import ConfirmDialog from '../components/ConfirmDialog'
import Pager from '../components/Pager'
import SearchForm from '../components/SearchForm'
import { TrashIcon } from '../components/Icons'

const PAGE_SIZE = 20

// Accounts of the public site. Staff can make someone VIP or close the account.
export default function UsersPage() {
  const t = useT()
  const can = useCan()
  const formatDate = useFormatDate()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const page = Number(params.get('page')) || 0
  const [confirm, setConfirm] = useState(null)
  const [rowError, setRowError] = useState(null)

  const { data, error, loading, reload } = useLoad(
    () => api.get('/api/manage/users', { params: { q, page, size: PAGE_SIZE } }).then((r) => r.data),
    [q, page],
  )

  function go(next) {
    const p = new URLSearchParams()
    if (next.q) p.set('q', next.q)
    if (next.page) p.set('page', next.page)
    setParams(p)
  }

  async function changeRole(user, role) {
    setRowError(null)
    try {
      await api.put(`/api/manage/users/${user.id}/role`, { role })
      reload()
    } catch (e) {
      setRowError(errorCode(e))
    }
  }

  function askDelete(user) {
    setConfirm({
      message: t('users.confirmDelete').replace('{name}', user.fullName),
      run: async () => {
        await api.delete(`/api/manage/users/${user.id}`)
        reload()
      },
    })
  }

  return (
    <section>
      <header className="page-head">
        <h1>{t('sections.users')}</h1>
        {data && <span className="muted">{t('common.total').replace('{count}', data.totalItems)}</span>}
      </header>

      <SearchForm key={q} value={q} onSearch={(text) => go({ q: text })} placeholder={t('users.search')} />

      {rowError && <p className="form-error" role="alert">{t(`errors.${rowError}`)}</p>}
      {loading && !data && <p className="loading">{t('common.loading')}</p>}
      {error && <p className="form-error" role="alert">{t(`errors.${error}`)}</p>}

      {data && data.items.length === 0 && <p className="empty">{t('common.empty')}</p>}
      {data && data.items.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{t('users.name')}</th>
                <th>{t('users.email')}</th>
                <th>{t('users.role')}</th>
                <th>{t('users.joined')}</th>
                {can('USERS_DELETE') && <th aria-label={t('common.actions')} />}
              </tr>
            </thead>
            <tbody>
              {data.items.map((user) => (
                <tr key={user.id}>
                  <td>
                    <span className="person">
                      <Avatar name={user.fullName} photoUrl={user.photoUrl} size={30} />
                      {user.fullName}
                    </span>
                  </td>
                  <td>{user.email}</td>
                  <td>
                    {can('USERS_EDIT') ? (
                      <select
                        value={user.role}
                        onChange={(e) => changeRole(user, e.target.value)}
                        aria-label={t('users.role')}
                      >
                        <option value="USER">{t('users.roles.USER')}</option>
                        <option value="VIP">{t('users.roles.VIP')}</option>
                      </select>
                    ) : (
                      <span className={user.role === 'VIP' ? 'badge badge-red' : 'badge'}>{t(`users.roles.${user.role}`)}</span>
                    )}
                  </td>
                  <td className="date">{formatDate(user.createdAt)}</td>
                  {can('USERS_DELETE') && (
                    <td className="actions">
                      <button className="icon-btn" onClick={() => askDelete(user)} title={t('common.delete')} aria-label={t('common.delete')}>
                        <TrashIcon size={18} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && <Pager page={data.page} totalPages={data.totalPages} onChange={(p) => go({ q, page: p })} />}
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </section>
  )
}
