import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../api/client'
import errorCode from '../api/errorCode'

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
    // the profile page changed the name or photo, keep the menu in step
    profileSaved(state, action) {
      if (!state.user) return
      state.user.fullName = action.payload.fullName
      state.user.photoUrl = action.payload.photoUrl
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

export const { logout, profileSaved } = authSlice.actions
export default authSlice.reducer
