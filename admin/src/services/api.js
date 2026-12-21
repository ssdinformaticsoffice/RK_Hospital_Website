import axios from 'axios'

export const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '') + '/admin',
  withCredentials: true,
  timeout: 12000,
})
api.interceptors.response.use(r => r.data, error => {
  if (error.response?.status === 401 && error.config.url !== '/login') {
    window.dispatchEvent(new Event('session-ended'))
  }
  return Promise.reject(error)
})
