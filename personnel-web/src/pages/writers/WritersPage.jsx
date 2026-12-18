import { useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import api, { fileUrl } from '../../api/client'
import { useCan, useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog'
import Pagination from '../../components/Pagination/Pagination'
import SearchBar from '../../components/SearchBar/SearchBar'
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
  const [searchTerm, setSearchTerm] = useState('')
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

  const writers = (data?.items ?? []).filter((w) => w.name.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    <div className="team-list-container">
      <div className="team-list-header">
        <h1>{t('sections.writers')}</h1>
        {can('WRITERS_ADD') && (
          <Link to="/writers/new" className="btn-primary">{t('writers.add')}</Link>
        )}
      </div>
      <div className="list-toolbar">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder={t('search.writers')} />
      </div>

      {error && <div className="error-message">{t(`errors.${error}`)}</div>}

      {loading && !data ? (
        <div className="loading">{t('common.loading')}</div>
      ) : writers.length === 0 ? (
        <div className="empty-state">{t('common.empty')}</div>
      ) : (
        <>
          <table className="team-table">
            <thead>
              <tr>
                <th>{t('writers.photo')}</th>
                <th>{t('writers.name')}</th>
                <th>{t('writers.bio')}</th>
                {showActions && <th>{t('common.actions')}</th>}
              </tr>
            </thead>
            <tbody>
              {writers.map((writer) => (
                <tr key={writer.id}>
                  <td>
                    {writer.photoUrl ? (
                      <img src={fileUrl(writer.photoUrl)} alt={writer.name} className="team-logo-thumbnail" />
                    ) : (
                      '-'
                    )}
                  </td>
                  <td>
                    <div>{writer.name}</div>
                  </td>
                  <td>{writer.bio || '-'}</td>
                  {showActions && (
                    <td className="actions">
                      {can('WRITERS_EDIT') && (
                        <Link to={`/writers/${writer.id}`} className="action-link">{t('common.edit')}</Link>
                      )}
                      {can('WRITERS_DELETE') && (
                        <button className="action-btn delete" onClick={() => askDelete(writer)}>{t('common.delete')}</button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  )
}
