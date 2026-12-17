import { useState } from 'react'
import { Link, Route, Routes, useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api from '../../api/client'
import { useCan, useFormatDate, useLoad } from '../../hooks'
import { ownsAll } from '../../permissions'
import useT from '../../i18n/useT'
import Avatar from '../../components/Avatar'
import ConfirmDialog from '../../components/ConfirmDialog'
import Pager from '../../components/Pager'
import SearchForm from '../../components/SearchForm'
import { EditIcon, PlusIcon, TrashIcon } from '../../components/Icons'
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

  return (
    <section>
      <header className="page-head">
        <h1>{t('sections.staff')}</h1>
        {data && <span className="muted">{t('common.total').replace('{count}', data.totalItems)}</span>}
        {can('STAFF_ADD') && (
          <Link className="btn" to="new"><PlusIcon size={18} />{t('staff.add')}</Link>
        )}
      </header>

      <SearchForm key={q} value={q} onSearch={(text) => go({ q: text })} placeholder={t('users.search')} />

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
                <th>{t('staff.groups')}</th>
                <th>{t('staff.created')}</th>
                <th aria-label={t('common.actions')} />
              </tr>
            </thead>
            <tbody>
              {data.items.map((staff) => {
                const allowed = groups.data && canManage(staff)
                const self = staff.id === me.id
                return (
                  <tr key={staff.id}>
                    <td>
                      <span className="person">
                        <Avatar name={staff.fullName} photoUrl={staff.photoUrl} size={30} />
                        {staff.fullName}
                      </span>
                    </td>
                    <td>{staff.email}</td>
                    <td>
                      {staff.superUser ? (
                        <span className="badge badge-red">{t('staff.superUser')}</span>
                      ) : (
                        <span className="badges">
                          {staff.groups.map((g) => <span key={g.id} className="badge">{g.name}</span>)}
                          {staff.groups.length === 0 && <span className="muted">-</span>}
                        </span>
                      )}
                    </td>
                    <td className="date">{formatDate(staff.createdAt)}</td>
                    <td className="actions">
                      {can('STAFF_EDIT') && (
                        allowed
                          ? <Link className="icon-btn" to={String(staff.id)} title={t('common.edit')} aria-label={t('common.edit')}><EditIcon size={18} /></Link>
                          : <button className="icon-btn" disabled title={t('staff.locked')} aria-label={t('common.edit')}><EditIcon size={18} /></button>
                      )}
                      {can('STAFF_DELETE') && (
                        <button
                          className="icon-btn"
                          onClick={() => askDelete(staff)}
                          disabled={!allowed || self}
                          title={self ? t('errors.CANNOT_DELETE_SELF') : allowed ? t('common.delete') : t('staff.locked')}
                          aria-label={t('common.delete')}
                        >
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

      {data && <Pager page={data.page} totalPages={data.totalPages} onChange={(p) => go({ q, page: p })} />}
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </section>
  )
}
