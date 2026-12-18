import { useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import api from '../../api/client'
import { useCan, useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import Avatar from '../../components/Avatar'
import ConfirmDialog from '../../components/ConfirmDialog'
import Pager from '../../components/Pager'
import { EditIcon, PlusIcon, TrashIcon } from '../../components/Icons'
import WriterForm from './WriterForm'

export default function WritersPage() {
  return (
    <Routes>
      <Route index element={<WriterList />} />
      <Route path="new" element={<WriterForm />} />
      <Route path=":id" element={<WriterForm />} />
    </Routes>
  )
}

function WriterList() {
  const t = useT()
  const can = useCan()
  const [page, setPage] = useState(0)
  const [confirm, setConfirm] = useState(null)
  const { data, error, loading, reload } = useLoad(
    () => api.get('/api/manage/writers', { params: { page } }).then((r) => r.data),
    [page],
  )
  const showActions = can('WRITERS_EDIT') || can('WRITERS_DELETE')

  function askDelete(writer) {
    setConfirm({
      message: t('writers.confirmDelete').replace('{name}', writer.name),
      run: async () => {
        await api.delete(`/api/manage/writers/${writer.id}`)
        reload()
      },
    })
  }

  return (
    <section>
      <header className="page-head">
        <h1>{t('sections.writers')}</h1>
        {can('WRITERS_ADD') && <Link className="btn" to="new"><PlusIcon size={18} />{t('writers.add')}</Link>}
      </header>

      {loading && !data && <p className="loading">{t('common.loading')}</p>}
      {error && <p className="form-error" role="alert">{t(`errors.${error}`)}</p>}
      {data?.items.length === 0 && <p className="empty">{t('common.empty')}</p>}

      {data?.items.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{t('writers.name')}</th>
                <th>{t('writers.bio')}</th>
                {showActions && <th aria-label={t('common.actions')} />}
              </tr>
            </thead>
            <tbody>
              {data.items.map((writer) => (
                <tr key={writer.id}>
                  <td><span className="team-cell"><Avatar name={writer.name} photoUrl={writer.photoUrl} /><strong>{writer.name}</strong></span></td>
                  <td className="muted">{writer.bio || '-'}</td>
                  {showActions && (
                    <td className="actions">
                      {can('WRITERS_EDIT') && (
                        <Link className="icon-btn" to={String(writer.id)} title={t('common.edit')} aria-label={t('common.edit')}><EditIcon size={18} /></Link>
                      )}
                      {can('WRITERS_DELETE') && (
                        <button className="icon-btn" onClick={() => askDelete(writer)} title={t('common.delete')} aria-label={t('common.delete')}><TrashIcon size={18} /></button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pager page={data.page} totalPages={data.totalPages} onChange={setPage} />}

      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </section>
  )
}
