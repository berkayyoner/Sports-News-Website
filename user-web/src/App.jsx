import { useEffect } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { loadMe } from './store/authSlice'
import NavBar from './components/NavBar/NavBar'
import PageNavBar from './components/PageNavBar'
import Footer from './components/Footer/Footer'
import HomePage from './pages/HomePage'
import NewsPage from './pages/NewsPage'
import SearchPage from './pages/SearchPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ProfilePage from './pages/ProfilePage'
import EditProfilePage from './pages/EditProfilePage'
import InfoPage from './pages/InfoPage'
import EventsPage from './pages/EventsPage'
import GalleryPage from './pages/GalleryPage'
import AlbumPage from './pages/AlbumPage'
import WritersPage from './pages/WritersPage'
import WriterPage from './pages/WriterPage'
import ContactPage from './pages/ContactPage'
import NotFoundPage from './pages/NotFoundPage'
import './App.css'

export default function App() {
  const dispatch = useDispatch()
  const token = useSelector((s) => s.auth.token)
  const user = useSelector((s) => s.auth.user)

  // a token from an earlier visit: fetch the user it belongs to
  useEffect(() => {
    if (token && !user) dispatch(loadMe())
  }, [token, user, dispatch])

  // a followed link starts at the top, back and forward keep their place
  const { pathname } = useLocation()
  const navigationType = useNavigationType()
  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0)
  }, [pathname, navigationType])

  return (
    <div className="App">
      <div className="app-header">
        <NavBar />
        <PageNavBar />
      </div>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/news/:id" element={<NewsPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/profile/edit" element={<EditProfilePage />} />
          <Route path="/profile/:id" element={<ProfilePage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/gallery/:id" element={<AlbumPage />} />
          <Route path="/writers" element={<WritersPage />} />
          <Route path="/writers/:id" element={<WriterPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/about" element={<InfoPage page="about" />} />
          <Route path="/privacy" element={<InfoPage page="privacy" />} />
          <Route path="/terms" element={<InfoPage page="terms" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
