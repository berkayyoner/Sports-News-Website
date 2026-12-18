import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../api/client'
import errorCode from '../api/errorCode'
import { useCan, useFormatDate, useLoad, useSearchText } from '../hooks'
import useT from '../i18n/useT'
import ConfirmDialog from '../components/ConfirmDialog/ConfirmDialog'
import Pagination from '../components/Pagination/Pagination'
import SearchBar from '../components/SearchBar/SearchBar'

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

  const [searchText, setSearchText] = useSearchText(q, (text) => go({ q: text }))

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

  const canEdit = can('USERS_EDIT')
  const canDelete = can('USERS_DELETE')

  return (
    <div className="users-list-container">
      <div className="users-list-header">
        <h1>{t('sections.users')}</h1>
      </div>
      <div className="list-toolbar">
        <SearchBar value={searchText} onChange={setSearchText} placeholder={t('users.search')} />
      </div>

      {rowError && <div className="error-message">{t(`errors.${rowError}`)}</div>}
      {error && <div className="error-message">{t(`errors.${error}`)}</div>}

      {loading && !data ? (
        <div className="loading">{t('common.loading')}</div>
      ) : !data || data.items.length === 0 ? (
        <div className="empty-state">{t('common.empty')}</div>
      ) : (
        <>
          <table className="users-table">
            <thead>
              <tr>
                <th>{t('users.email')}</th>
                <th>{t('users.name')}</th>
                <th>{t('users.role')}</th>
                <th>{t('users.joined')}</th>
                {canDelete && <th>{t('common.actions')}</th>}
              </tr>
            </thead>
            <tbody>
              {data.items.map((user) => (
                <tr key={user.id}>
                  <td>{user.email}</td>
                  <td>{user.fullName || '-'}</td>
                  <td>
                    {canEdit ? (
                      <button
                        className={`tier-toggle ${user.role === 'VIP' ? 'vip' : 'standard'}`}
                        onClick={() => changeRole(user, user.role === 'VIP' ? 'USER' : 'VIP')}
                        title={t(user.role === 'VIP' ? 'users.clickToMakeMember' : 'users.clickToMakeVip')}
                      >
                        {t(`users.roles.${user.role}`)}
                      </button>
                    ) : (
                      <span>{t(`users.roles.${user.role}`)}</span>
                    )}
                  </td>
                  <td>{formatDate(user.createdAt)}</td>
                  {canDelete && (
                    <td className="actions">
                      <button className="action-btn delete" onClick={() => askDelete(user)}>{t('common.delete')}</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={(p) => go({ q, page: p })} />
        </>
      )}

      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  )
}
