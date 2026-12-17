import { useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import api from '../../api/client'
import { useCan, useLoad } from '../../hooks'
import useT from '../../i18n/useT'
import ConfirmDialog from '../../components/ConfirmDialog'
import { EditIcon, PlusIcon, TrashIcon } from '../../components/Icons'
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
  const { data, error, loading, reload } = useLoad(() => api.get('/api/manage/categories').then((r) => r.data), [])

  function askDelete(category) {
    setConfirm({
      message: t('categories.confirmDelete').replace('{name}', nameIn(category, 'tr')),
      run: async () => {
        await api.delete(`/api/manage/categories/${category.id}`)
        reload()
      },
    })
  }

  return (
    <section>
      <header className="page-head">
        <h1>{t('sections.categories')}</h1>
        {can('CATEGORIES_ADD') && (
          <Link className="btn" to="new"><PlusIcon size={18} />{t('categories.add')}</Link>
        )}
      </header>

      {loading && <p className="loading">{t('common.loading')}</p>}
      {error && <p className="form-error" role="alert">{t(`errors.${error}`)}</p>}
      {data && data.length === 0 && <p className="empty">{t('common.empty')}</p>}

      {data && data.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{t('categories.nameTr')}</th>
                <th>{t('categories.nameEn')}</th>
                <th>{t('categories.slug')}</th>
                {(can('CATEGORIES_EDIT') || can('CATEGORIES_DELETE')) && <th aria-label={t('common.actions')} />}
              </tr>
            </thead>
            <tbody>
              {data.map((category) => (
                <tr key={category.id}>
                  <td><strong>{nameIn(category, 'tr')}</strong></td>
                  <td>{nameIn(category, 'en') ?? <span className="muted">-</span>}</td>
                  <td><code>{category.slug}</code></td>
                  {(can('CATEGORIES_EDIT') || can('CATEGORIES_DELETE')) && (
                    <td className="actions">
                      {can('CATEGORIES_EDIT') && (
                        <Link className="icon-btn" to={String(category.id)} title={t('common.edit')} aria-label={t('common.edit')}>
                          <EditIcon size={18} />
                        </Link>
                      )}
                      {can('CATEGORIES_DELETE') && (
                        <button className="icon-btn" onClick={() => askDelete(category)} title={t('common.delete')} aria-label={t('common.delete')}>
                          <TrashIcon size={18} />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </section>
  )
}
