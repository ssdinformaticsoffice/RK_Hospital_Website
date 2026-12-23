import axios from 'axios'

export const TOKEN_KEY = 'rk_admin_token'

const apiBase = import.meta.env.VITE_API_URL?.trim() || '/api'

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY)
}

const storedToken = getAuthToken()

export const api = axios.create({
  baseURL: apiBase.replace(/\/+$/, '') + '/admin',
  timeout: 12000,
  headers: storedToken ? { Authorization: `Bearer ${storedToken}` } : {},
})

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
    api.defaults.headers.common.Authorization = `Bearer ${token}`
  } else {
    localStorage.removeItem(TOKEN_KEY)
    delete api.defaults.headers.common.Authorization
  }
}

api.interceptors.request.use(config => {
  const token = getAuthToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  else delete config.headers.Authorization
  return config
})
api.interceptors.response.use(r => r.data, error => {
  if (error.response?.status === 401 && error.config?.url !== '/login') {
    setAuthToken(null)
    window.dispatchEvent(new Event('session-ended'))
  }
  return Promise.reject(error)
})
