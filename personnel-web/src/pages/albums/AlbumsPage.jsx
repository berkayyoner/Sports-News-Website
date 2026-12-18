import { useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import api from '../../api/client'
import { useCan, useFormatDate, useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog'
import Pagination from '../../components/Pagination/Pagination'
import SearchBar from '../../components/SearchBar/SearchBar'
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
  const [searchTerm, setSearchTerm] = useState('')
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

  const albums = (data?.items ?? []).filter((a) => a.title.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    <div className="gallery-album-list-container">
      <div className="gallery-album-list-header">
        <h1>{t('sections.albums')}</h1>
        {can('ALBUMS_ADD') && (
          <Link to="/albums/new" className="btn-primary">{t('albums.add')}</Link>
        )}
      </div>
      <div className="list-toolbar">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder={t('search.albums')} />
      </div>

      {error && <div className="error-message">{t(`errors.${error}`)}</div>}

      {loading && !data ? (
        <div className="loading">{t('common.loading')}</div>
      ) : albums.length === 0 ? (
        <div className="empty-state">{t('common.empty')}</div>
      ) : (
        <>
          <table className="gallery-album-table">
            <thead>
              <tr>
                <th>{t('albums.title')}</th>
                <th>{t('news.category')}</th>
                <th>{t('albums.pictures')}</th>
                <th>{t('albums.created')}</th>
                {showActions && <th>{t('common.actions')}</th>}
              </tr>
            </thead>
            <tbody>
              {albums.map((album) => (
                <tr key={album.id}>
                  <td>{album.title}</td>
                  <td>{album.category.name}</td>
                  <td>{album.pictureCount}</td>
                  <td>{formatDate(album.createdAt)}</td>
                  {showActions && (
                    <td className="actions">
                      {can('ALBUMS_EDIT') && (
                        <Link to={`/albums/${album.id}`} className="action-link">{t('common.edit')}</Link>
                      )}
                      {can('ALBUMS_DELETE') && (
                        <button className="action-btn delete" onClick={() => askDelete(album)}>{t('common.delete')}</button>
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
