import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { loadMe } from './store/authSlice'
import { sectionsOf } from './sections'
import useT from './i18n/useT'
import NavBar from './components/NavBar'
import Sidebar from './components/Sidebar'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import SectionPage from './pages/SectionPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  const token = useSelector((s) => s.auth.token)
  const user = useSelector((s) => s.auth.user)

  return (
    <>
      <NavBar />
      {/* the address stays the same, so after logging in the requested page opens */}
      {!token && <LoginPage />}
      {token && !user && <Restoring />}
      {token && user && <Panel user={user} />}
    </>
  )
}

// a token from an earlier visit: fetch the staff member it belongs to
function Restoring() {
  const t = useT()
  const dispatch = useDispatch()
  const error = useSelector((s) => s.auth.error)

  useEffect(() => {
    dispatch(loadMe())
  }, [dispatch])

  if (!error) return <p className="loading">{t('common.loading')}</p>
  return (
    <div className="centered">
      <p>{t(`errors.${error}`)}</p>
      <button className="btn" onClick={() => dispatch(loadMe())}>{t('common.retry')}</button>
    </div>
  )
}

function Panel({ user }) {
  const sections = sectionsOf(user)
  return (
    <div className="panel">
      <Sidebar sections={sections} />
      <main className="page">
        <Routes>
          <Route path="/" element={<HomePage user={user} sections={sections} />} />
          {sections.map(({ key, path, Page }) => (
            <Route key={key} path={`${path}/*`} element={Page ? <Page /> : <SectionPage section={{ key }} />} />
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  )
}
