import axios from 'axios'

export const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '') + '/admin',
  timeout: 12000,
})
api.interceptors.request.use(config => {
  const token = sessionStorage.getItem('rk_admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})
api.interceptors.response.use(r => r.data, error => {
  if (error.response?.status === 401 && error.config.url !== '/login') {
    window.dispatchEvent(new Event('session-ended'))
  }
  return Promise.reject(error)
})
