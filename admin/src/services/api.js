import axios from 'axios'

const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const storedToken = sessionStorage.getItem('rk_admin_token')

export const api = axios.create({
  baseURL: apiBase.replace(/\/+$/, '') + '/admin',
  timeout: 12000,
  headers: storedToken ? { Authorization: `Bearer ${storedToken}` } : {},
})

export function setAuthToken(token) {
  if (token) {
    sessionStorage.setItem('rk_admin_token', token)
    api.defaults.headers.common.Authorization = `Bearer ${token}`
  } else {
    sessionStorage.removeItem('rk_admin_token')
    delete api.defaults.headers.common.Authorization
  }
}

api.interceptors.request.use(config => {
  const token = sessionStorage.getItem('rk_admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  else delete config.headers.Authorization
  return config
})
api.interceptors.response.use(r => r.data, error => {
  if (error.response?.status === 401 && error.config.url !== '/login') {
    setAuthToken(null)
    window.dispatchEvent(new Event('session-ended'))
  }
  return Promise.reject(error)
})
