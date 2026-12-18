import { useState } from 'react'
import { Link, Route, Routes, useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api from '../../api/client'
import { useCan, useFormatDate, useLoad, useSearchText } from '../../hooks'
import { ownsAll } from '../../permissions'
import useT from '../../i18n/useT'
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog'
import Pagination from '../../components/Pagination/Pagination'
import SearchBar from '../../components/SearchBar/SearchBar'
import StaffForm from './StaffForm'

const PAGE_SIZE = 20

export default function StaffPage() {
  return (
    <Routes>
      <Route index element={<StaffList />} />
      <Route path="new" element={<StaffForm />} />
      <Route path=":id" element={<StaffForm />} />
    </Routes>
  )
}

function StaffList() {
  const t = useT()
  const can = useCan()
  const formatDate = useFormatDate()
  const me = useSelector((s) => s.auth.user)
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const page = Number(params.get('page')) || 0
  const [confirm, setConfirm] = useState(null)

  const { data, error, loading, reload } = useLoad(
    () => api.get('/api/manage/staff', { params: { q, page, size: PAGE_SIZE } }).then((r) => r.data),
    [q, page],
  )
  // needed to tell which accounts this staff member is allowed to change
  const groups = useLoad(() => api.get('/api/manage/groups').then((r) => r.data), [])

  function go(next) {
    const p = new URLSearchParams()
    if (next.q) p.set('q', next.q)
    if (next.page) p.set('page', next.page)
    setParams(p)
  }

  const [searchText, setSearchText] = useSearchText(q, (text) => go({ q: text }))

  // same rule as the API: the super user only by the super user, others only with all of their permissions
  function canManage(staff) {
    if (staff.superUser) return me.superUser
    const permissions = staff.groups.flatMap((g) => groups.data?.find((x) => x.id === g.id)?.permissions ?? [])
    return ownsAll(me.permissions, permissions)
  }

  function askDelete(staff) {
    setConfirm({
      message: t('staff.confirmDelete').replace('{name}', staff.fullName),
      run: async () => {
        await api.delete(`/api/manage/staff/${staff.id}`)
        reload()
      },
    })
  }

  const showActions = can('STAFF_EDIT') || can('STAFF_DELETE')

  return (
    <div className="personnel-list-container">
      <div className="personnel-list-header">
        <h1>{t('sections.staff')}</h1>
        {can('STAFF_ADD') && (
          <Link to="/staff/new" className="btn-primary">{t('staff.add')}</Link>
        )}
      </div>
      <div className="list-toolbar">
        <SearchBar value={searchText} onChange={setSearchText} placeholder={t('users.search')} />
      </div>

      {error && <div className="error-message">{t(`errors.${error}`)}</div>}

      {loading && !data ? (
        <div className="loading">{t('common.loading')}</div>
      ) : !data || data.items.length === 0 ? (
        <div className="empty-state">{t('common.empty')}</div>
      ) : (
        <>
          <table className="personnel-table">
            <thead>
              <tr>
                <th>{t('users.name')}</th>
                <th>{t('users.email')}</th>
                <th>{t('staff.groups')}</th>
                <th>{t('staff.created')}</th>
                {showActions && <th>{t('common.actions')}</th>}
              </tr>
            </thead>
            <tbody>
              {data.items.map((staff) => {
                const allowed = groups.data && canManage(staff)
                const self = staff.id === me.id
                return (
                  <tr key={staff.id}>
                    <td>{staff.fullName}</td>
                    <td>{staff.email}</td>
                    <td>
                      {staff.superUser
                        ? t('staff.superUser')
                        : staff.groups.length > 0
                          ? staff.groups.map((g) => g.name).join(', ')
                          : '-'}
                    </td>
                    <td>{formatDate(staff.createdAt)}</td>
                    {showActions && (
                      <td className="actions">
                        {can('STAFF_EDIT') &&
                          (allowed ? (
                            <Link to={`/staff/${staff.id}`} className="action-link">{t('common.edit')}</Link>
                          ) : (
                            <button className="action-btn disabled" disabled title={t('staff.locked')}>{t('common.edit')}</button>
                          ))}
                        {can('STAFF_DELETE') && (
                          <button
                            className={`action-btn delete ${!allowed || self ? 'disabled' : ''}`}
                            onClick={() => askDelete(staff)}
                            disabled={!allowed || self}
                            title={self ? t('errors.CANNOT_DELETE_SELF') : allowed ? '' : t('staff.locked')}
                          >
                            {t('common.delete')}
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={(p) => go({ q, page: p })} />
        </>
      )}

      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  )
}
