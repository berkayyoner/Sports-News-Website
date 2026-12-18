import { useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import api from '../../api/client'
import { useCan, useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog'
import SearchBar from '../../components/SearchBar/SearchBar'
import CategoryForm, { nameIn } from './CategoryForm'

export default function CategoriesPage() {
  return (
    <Routes>
      <Route index element={<CategoryList />} />
      <Route path="new" element={<CategoryForm />} />
      <Route path=":id" element={<CategoryForm />} />
    </Routes>
  )
}

function CategoryList() {
  const t = useT()
  const can = useCan()
  const [confirm, setConfirm] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const { data, error, loading, reload } = useLoad(() => api.get('/api/manage/categories').then((r) => r.data), [])
  const showActions = can('CATEGORIES_EDIT') || can('CATEGORIES_DELETE')

  function askDelete(category) {
    setConfirm({
      message: t('categories.confirmDelete').replace('{name}', nameIn(category, 'tr')),
      run: async () => {
        await api.delete(`/api/manage/categories/${category.id}`)
        reload()
      },
    })
  }

  const term = searchTerm.toLowerCase()
  const categories = (data ?? []).filter((c) =>
    [nameIn(c, 'tr'), nameIn(c, 'en'), c.slug].some((text) => text?.toLowerCase().includes(term)),
  )

  return (
    <div className="category-list-container">
      <div className="category-list-header">
        <h1>{t('sections.categories')}</h1>
        {can('CATEGORIES_ADD') && (
          <Link to="/categories/new" className="btn-primary">{t('categories.add')}</Link>
        )}
      </div>
      <div className="list-toolbar">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder={t('search.categories')} />
      </div>

      {error && <div className="error-message">{t(`errors.${error}`)}</div>}

      {loading ? (
        <div className="loading">{t('common.loading')}</div>
      ) : categories.length === 0 ? (
        <div className="empty-state">{t('common.empty')}</div>
      ) : (
        <table className="category-table">
          <thead>
            <tr>
              <th>{t('categories.nameTr')}</th>
              <th>{t('categories.nameEn')}</th>
              <th>{t('categories.slug')}</th>
              {showActions && <th>{t('common.actions')}</th>}
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td>{nameIn(category, 'tr')}</td>
                <td>{nameIn(category, 'en') || '-'}</td>
                <td>{category.slug}</td>
                {showActions && (
                  <td className="actions">
                    {can('CATEGORIES_EDIT') && (
                      <Link to={`/categories/${category.id}`} className="action-link">{t('common.edit')}</Link>
                    )}
                    {can('CATEGORIES_DELETE') && (
                      <button className="action-btn delete" onClick={() => askDelete(category)}>{t('common.delete')}</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  )
}
