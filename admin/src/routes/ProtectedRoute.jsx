import { Navigate, Outlet } from 'react-router-dom'

export default function ProtectedRoute({ admin }) {
  return admin ? <Outlet/> : <Navigate replace to="/login"/>
}
