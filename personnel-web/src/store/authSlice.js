import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../api/client'
import errorCode from '../api/errorCode'

// Accounts of the public site have a valid login too, but /manage/me refuses them.
// The token is only stored after that check.
export const login = createAsyncThunk('auth/login', async (form, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/api/auth/login', form)
    const me = await api.get('/api/manage/me', { headers: { Authorization: `Bearer ${data.token}` } })
    return { token: data.token, user: me.data }
  } catch (e) {
    return rejectWithValue(staffError(e))
  }
})

// Called on startup when a token is already stored
export const loadMe = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/api/manage/me')
    return data
  } catch (e) {
    return rejectWithValue(staffError(e))
  }
})

function staffError(e) {
  const code = errorCode(e)
  return code === 'FORBIDDEN' ? 'NOT_STAFF' : code
}

function signOut(state, error = null) {
  state.user = null
  state.token = null
  state.error = error
  localStorage.removeItem('token')
}

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: localStorage.getItem('token'),
    loading: false,
    error: null,
  },
  reducers: {
    logout(state) {
      signOut(state)
    },
    sessionExpired(state) {
      signOut(state, 'SESSION_EXPIRED')
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload.user
        state.token = action.payload.token
        state.loading = false
        localStorage.setItem('token', action.payload.token)
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(loadMe.pending, (state) => { state.error = null })
      .addCase(loadMe.fulfilled, (state, action) => { state.user = action.payload })
      .addCase(loadMe.rejected, (state, action) => {
        // keep the token while the API is unreachable or failing, drop it if it was refused
        if (action.payload === 'NETWORK' || action.payload === 'UNKNOWN') state.error = action.payload
        else signOut(state, action.payload)
      })
  },
})

export const { logout, sessionExpired } = authSlice.actions
export default authSlice.reducer
