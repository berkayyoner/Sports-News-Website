import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { loadMe } from './store/authSlice'
import { sectionsOf } from './sections'
import useT from './i18n/useT'
import AppLayout from './components/Layout/AppLayout'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  const token = useSelector((s) => s.auth.token)
  const user = useSelector((s) => s.auth.user)

  // the address stays the same, so after logging in the requested page opens
  if (!token) return <LoginPage />
  if (!user) return <Restoring />
  return <Panel user={user} />
}

// a token from an earlier visit: fetch the staff member it belongs to
function Restoring() {
  const t = useT()
  const dispatch = useDispatch()
  const error = useSelector((s) => s.auth.error)

  useEffect(() => {
    dispatch(loadMe())
  }, [dispatch])

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        {!error && <div className="loading">{t('common.loading')}</div>}
        {error && (
          <>
            <div className="error-message">{t(`errors.${error}`)}</div>
            <button className="btn-primary" onClick={() => dispatch(loadMe())}>{t('common.retry')}</button>
          </>
        )}
      </div>
    </div>
  )
}

function Panel({ user }) {
  const sections = sectionsOf(user)
  return (
    <AppLayout sections={sections}>
      <Routes>
        <Route path="/" element={<HomePage user={user} sections={sections} />} />
        {sections.map(({ key, path, Page }) => (
          <Route key={key} path={`${path}/*`} element={<Page />} />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppLayout>
  )
}
