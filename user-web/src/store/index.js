import { configureStore } from '@reduxjs/toolkit'
import settings from './settingsSlice'

const store = configureStore({
  reducer: { settings },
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
