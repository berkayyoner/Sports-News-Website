import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

const api = axios.create({ baseURL })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// The API answers 401 to an expired token even on public pages.
// Drop the token and repeat the request as a visitor.
api.interceptors.response.use(null, (error) => {
  const { config, response } = error
  if (response?.status === 401 && config.headers.Authorization) {
    localStorage.removeItem('token')
    delete config.headers.Authorization
    return api.request(config)
  }
  return Promise.reject(error)
})

// the API returns uploaded files as paths like /api/uploads/..., so prefix them with its address
export function fileUrl(path) {
  if (!path) return null
  return path.startsWith('/') ? baseURL + path : path
}

export default api
