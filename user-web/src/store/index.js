import { configureStore } from '@reduxjs/toolkit'
import settings from './settingsSlice'
import auth from './authSlice'

const store = configureStore({
  reducer: { settings, auth },
})

// keep theme and language across visits
store.subscribe(() => {
  const { theme, lang } = store.getState().settings
  localStorage.setItem('theme', theme)
  localStorage.setItem('lang', lang)
  document.documentElement.dataset.theme = theme
  document.documentElement.lang = lang
})

export default store
