import ChangePassword from './pages/auth/ChangePassword'
import SectionEditor from './pages/SectionEditor'
import Settings from './pages/Settings'
import GalleryManagement from './pages/GalleryManagement'
import Doctors from './pages/Doctors'
import PharmacyDetails from './pages/medical/PharmacyDetails'
import WeeklyReviews from './pages/medical/WeeklyReviews'
import Medicines from './pages/medical/MedicineList'
import Categories from './pages/medical/CategoryManagement'
import Enquiries from './pages/EnquiryManagement'
import AdminLayout from './layouts/AdminLayout'
import Records from './pages/Records'
import { sections } from './components/common/Sidebar'
import { useState, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { api, getAuthToken, setAuthToken, TOKEN_KEY } from './services/api'
import Login from './pages/auth/Login'
import Dashboard from './pages/Dashboard'
import ProtectedRoute from './routes/ProtectedRoute'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { notify } from './services/notifications'

const pages = { 'change-password': ChangePassword, services: SectionEditor, facilities: SectionEditor, settings: Settings, gallery: GalleryManagement, doctors: Doctors, pharmacy: PharmacyDetails, 'catalogue-reviews': WeeklyReviews, medicines: Medicines, enquiries: Enquiries, categories: Categories }

export default function App() {
  const [admin, setAdmin] = useState(null)
  const [state, setState] = useState('loading')
  useEffect(() => {
    if (!getAuthToken()) {
      setState('ready')
      return
    }
    api.get('/me').then(({ admin }) => {
      setAdmin(admin)
      setState('ready')
    }).catch(e => setState(e.response?.status === 401 ? 'ready' : 'offline'))
  }, [])
  function signOut(message = '') {
    setAuthToken(null)
    if (message) notify.success(message)
    setAdmin(null)
  }
  useEffect(() => {
    if (!admin) return
    const end = () => signOut('Your session ended. Please sign in again.')
    const onStorage = event => {
      if (event.key === TOKEN_KEY && !event.newValue) end()
    }
    const check = () => {
      if (Date.now() >= admin.expiresAt) return end()
      api.get('/me').catch(() => { }) // The API interceptor handles unauthorized responses.
    }
    const timer = Number.isFinite(admin.expiresAt) ? setTimeout(end, Math.max(0, admin.expiresAt - Date.now())) : undefined
    window.addEventListener('session-ended', end)
    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', check)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('session-ended', end)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', check)
    }
  }, [admin])
  if (state !== 'ready') return <main className="grid min-h-dvh place-content-center gap-5 text-center" role="status">
    {state === 'loading' ? 'Checking your session…' : <>Unable to reach the admin service.<button className="primary" onClick={() => location.reload()}>Retry</button></>}
  </main>
  return <BrowserRouter><Routes>
    <Route path="/login" element={admin ? <Navigate replace to="/dashboard" /> : <Login onLogin={setAdmin} />} />
    <Route element={<ProtectedRoute admin={admin} />}>
      <Route element={<AdminLayout admin={admin} onLogout={() => signOut()} />}>
        <Route path="/dashboard" element={<Dashboard />} />
        {sections.map(section => {
          const Page = pages[section.path] || Records
          return <Route key={section.path} path={'/' + section.path} element={<Page key={section.path} section={section} onChanged={() => signOut("Password changed. Sign in with your new password.")} />} />
        })}
      </Route>
    </Route>
    <Route path="*" element={<Navigate replace to={admin ? '/dashboard' : '/login'} />} />
  </Routes><ToastContainer position="top-right" autoClose={3500} newestOnTop closeOnClick pauseOnFocusLoss draggable theme="dark" /></BrowserRouter>
}

