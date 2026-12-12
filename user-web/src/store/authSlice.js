import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../api/client'

const KNOWN_ERRORS = ['EMAIL_TAKEN', 'INVALID_CREDENTIALS', 'TERMS_NOT_ACCEPTED']

// Turn an axios error into a code the pages can translate.
// The API puts its code in `message`; validation errors look like "acceptTerms: TERMS_NOT_ACCEPTED".
function errorCode(error) {
  if (!error.response) return 'NETWORK'
  const message = error.response.data?.message || ''
  return KNOWN_ERRORS.find((code) => message.includes(code)) || 'UNKNOWN'
}

export const login = createAsyncThunk('auth/login', async (form, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/api/auth/login', form)
    return data
  } catch (e) {
    return rejectWithValue(errorCode(e))
  }
})

export const register = createAsyncThunk('auth/register', async (form, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/api/auth/register', form)
    return data
  } catch (e) {
    return rejectWithValue(errorCode(e))
  }
})

// Called on startup when a token is already stored
export const loadMe = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/api/auth/me')
    return data
  } catch (e) {
    return rejectWithValue(errorCode(e))
  }
})

function signedIn(state, action) {
  state.user = action.payload.user
  state.token = action.payload.token
  state.loading = false
  localStorage.setItem('token', action.payload.token)
}

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: localStorage.getItem('token'),
    loading: false,
  },
  reducers: {
    logout(state) {
      state.user = null
      state.token = null
      localStorage.removeItem('token')
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => { state.loading = true })
      .addCase(login.fulfilled, signedIn)
      .addCase(login.rejected, (state) => { state.loading = false })
      .addCase(register.pending, (state) => { state.loading = true })
      .addCase(register.fulfilled, signedIn)
      .addCase(register.rejected, (state) => { state.loading = false })
      .addCase(loadMe.fulfilled, (state, action) => { state.user = action.payload })
      .addCase(loadMe.rejected, (state, action) => {
        // keep the token if the API is just unreachable, drop it if it was refused
        if (action.payload !== 'NETWORK') {
          state.token = null
          localStorage.removeItem('token')
        }
      })
  },
})

export const { logout } = authSlice.actions
export default authSlice.reducer
