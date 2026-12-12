import { createSlice } from '@reduxjs/toolkit'

export const LANGUAGES = ['tr', 'en']

function savedLang() {
  const lang = localStorage.getItem('lang')
  return LANGUAGES.includes(lang) ? lang : 'tr'
}

const settingsSlice = createSlice({
  name: 'settings',
  initialState: {
    theme: localStorage.getItem('theme') === 'dark' ? 'dark' : 'light',
    lang: savedLang(),
  },
  reducers: {
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark'
    },
    setLang(state, action) {
      if (LANGUAGES.includes(action.payload)) state.lang = action.payload
    },
  },
})

export const { toggleTheme, setLang } = settingsSlice.actions
export default settingsSlice.reducer
