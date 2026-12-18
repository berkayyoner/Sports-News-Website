import { createSlice } from '@reduxjs/toolkit'

export const LANGUAGES = ['tr', 'en']

function savedLang() {
  const lang = localStorage.getItem('lang')
  return LANGUAGES.includes(lang) ? lang : 'tr'
}

// open on the first visit
function savedSidebar() {
  const saved = localStorage.getItem('sidebar')
  return saved ? saved === 'open' : true
}

const settingsSlice = createSlice({
  name: 'settings',
  initialState: {
    theme: localStorage.getItem('theme') === 'dark' ? 'dark' : 'light',
    lang: savedLang(),
    sidebarOpen: savedSidebar(),
  },
  reducers: {
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark'
    },
    setLang(state, action) {
      if (LANGUAGES.includes(action.payload)) state.lang = action.payload
    },
    setSidebarOpen(state, action) {
      state.sidebarOpen = action.payload
    },
  },
})

export const { toggleTheme, setLang, setSidebarOpen } = settingsSlice.actions
export default settingsSlice.reducer
