import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

const api = axios.create({ baseURL })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// the API returns uploaded files as paths like /api/uploads/..., so prefix them with its address
export function fileUrl(path) {
  return path ? baseURL + path : null
}

export default api
