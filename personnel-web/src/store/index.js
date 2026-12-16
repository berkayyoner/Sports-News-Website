import { configureStore } from '@reduxjs/toolkit'
import api from '../api/client'
import settings from './settingsSlice'
import auth, { sessionExpired } from './authSlice'

const store = configureStore({
  reducer: { settings, auth },
})

// keep theme, language and the sidebar across visits
store.subscribe(() => {
  const { theme, lang, sidebarOpen } = store.getState().settings
  localStorage.setItem('theme', theme)
  localStorage.setItem('lang', lang)
  localStorage.setItem('sidebar', sidebarOpen ? 'open' : 'closed')
  document.documentElement.dataset.theme = theme
  document.documentElement.lang = lang
})

// nothing in the panel is public, so an expired token always means back to the login page
api.interceptors.response.use(null, (error) => {
  if (error.response?.status === 401 && store.getState().auth.token) {
    store.dispatch(sessionExpired())
  }
  return Promise.reject(error)
})

export default store
