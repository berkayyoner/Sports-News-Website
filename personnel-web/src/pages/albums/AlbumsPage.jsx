import { useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import api from '../../api/client'
import { useCan, useFormatDate, useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ConfirmDialog from '../../components/ConfirmDialog'
import Pager from '../../components/Pager'
import { EditIcon, PlusIcon, TrashIcon } from '../../components/Icons'
import AlbumForm from './AlbumForm'

export default function AlbumsPage() {
  return (
    <Routes>
      <Route index element={<AlbumList />} />
      <Route path="new" element={<AlbumForm />} />
      <Route path=":id" element={<AlbumForm />} />
    </Routes>
  )
}

function AlbumList() {
  const t = useT()
  const can = useCan()
  const formatDate = useFormatDate()
  const [page, setPage] = useState(0)
  const [confirm, setConfirm] = useState(null)
  const { data, error, loading, reload } = useLoad(
    () => api.get('/api/manage/albums', { params: { page } }).then((r) => r.data),
    [page],
  )
  const showActions = can('ALBUMS_EDIT') || can('ALBUMS_DELETE')

  function askDelete(album) {
    setConfirm({
      message: t('albums.confirmDelete').replace('{title}', album.title),
      run: async () => {
        await api.delete(`/api/manage/albums/${album.id}`)
        reload()
      },
    })
  }

  return (
    <section>
      <header className="page-head">
        <h1>{t('sections.albums')}</h1>
        {can('ALBUMS_ADD') && <Link className="btn" to="new"><PlusIcon size={18} />{t('albums.add')}</Link>}
      </header>

      {loading && !data && <p className="loading">{t('common.loading')}</p>}
      {error && <p className="form-error" role="alert">{t(`errors.${error}`)}</p>}
      {data?.items.length === 0 && <p className="empty">{t('common.empty')}</p>}

      {data?.items.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{t('albums.title')}</th>
                <th>{t('news.category')}</th>
                <th>{t('albums.pictures')}</th>
                <th>{t('albums.created')}</th>
                {showActions && <th aria-label={t('common.actions')} />}
              </tr>
            </thead>
            <tbody>
              {data.items.map((album) => (
                <tr key={album.id}>
                  <td><strong>{album.title}</strong></td>
                  <td>{album.category.name}</td>
                  <td>{album.pictureCount}</td>
                  <td>{formatDate(album.createdAt)}</td>
                  {showActions && (
                    <td className="actions">
                      {can('ALBUMS_EDIT') && (
                        <Link className="icon-btn" to={String(album.id)} title={t('common.edit')} aria-label={t('common.edit')}><EditIcon size={18} /></Link>
                      )}
                      {can('ALBUMS_DELETE') && (
                        <button className="icon-btn" onClick={() => askDelete(album)} title={t('common.delete')} aria-label={t('common.delete')}><TrashIcon size={18} /></button>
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
