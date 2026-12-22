import axios from 'axios'

const localDev = ['localhost', '127.0.0.1'].includes(window.location.hostname)
const apiBase = import.meta.env.VITE_API_URL ||
  (localDev ? `${window.location.protocol}//${window.location.hostname}:5000/api` : '/api')

export const api = axios.create({
  baseURL: apiBase.replace(/\/+$/, '') + '/admin',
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
