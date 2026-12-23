import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Menu, PanelLeftClose, PanelLeftOpen, LogOut } from 'lucide-react'
import Sidebar from '../components/common/Sidebar'
import { api } from '../services/api'
import { notify } from '../services/notifications'

export default function AdminLayout({admin,onLogout}) {
  const [compact,setCompact] = useState(() => localStorage.getItem('rk.sidebar') === 'compact')
  const [pending,setPending] = useState(false)
  const [error,setError] = useState('')
  const confirmation = useRef(null)
  const drawer = useRef(null)
  const {pathname} = useLocation()
  useEffect(() => {
    drawer.current.close()
    window.scrollTo(0,0)
  }, [pathname])
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)')
    const close = () => drawer.current.close()
    desktop.addEventListener('change',close)
    return () => desktop.removeEventListener('change',close)
  }, [])
  async function logout() {
    confirmation.current.close()
    setPending(true)
    try { await api.post('/logout'); onLogout() }
    catch { setError('Sign out failed. Please retry.'); notify.error('Sign out failed. Please retry.'); setPending(false) }
  }
  function toggle() {
    localStorage.setItem('rk.sidebar',compact?'full':'compact')
    setCompact(!compact)
  }
  return <div className="admin-shell min-h-dvh bg-[#091f2e] text-slate-50">
    <dialog ref={confirmation} aria-labelledby="logout-title" className="m-auto w-[92%] max-w-sm rounded-2xl bg-[#123247] p-6 text-white backdrop:bg-slate-950/75">
      <h2 id="logout-title" className="text-xl font-bold">Sign out?</h2>
      <p className="mt-3 text-slate-300">Any unsaved changes will be lost.</p>
      <div className="mt-6 flex justify-end gap-5">
        <button onClick={()=>confirmation.current.close()}>Cancel</button>
        <button className="primary" onClick={logout}>Confirm sign out</button>
      </div>
    </dialog>
    <aside className={'hidden lg:block fixed inset-y-0 left-0 overflow-y-auto bg-[#103449] '+(compact?'w-20':'w-64')}>
      <Sidebar compact={compact}/>
    </aside>
    <dialog ref={drawer} aria-label="Admin menu" className="m-0 w-80 max-w-[90vw] h-dvh max-h-dvh bg-[#103449] backdrop:bg-slate-950/60"
      onClick={event=>{if(event.target===drawer.current) drawer.current.close()}}>
      <Sidebar close={()=>drawer.current.close()}/>
    </dialog>
    <div className={compact?'lg:ml-20':'lg:ml-64'}>
      <header className="sticky top-0 z-10 bg-[#103449] border-b border-white/15">
        <div className="wrap flex items-center gap-3 h-18">
          <button className="lg:hidden p-2" aria-label="Open menu" onClick={()=>drawer.current.showModal()}><Menu/></button>
          <button className="hidden lg:block p-2 hover:bg-white/10 rounded-lg" aria-label={compact?'Expand sidebar':'Collapse sidebar'} aria-expanded={!compact} onClick={toggle}>
            {compact?<PanelLeftOpen/>:<PanelLeftClose/>}
          </button>
          <strong className="lg:hidden">RK Hospital</strong>
          <div className="ml-auto hidden sm:flex items-center gap-3 text-sm min-w-0">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-400/15 font-bold text-emerald-200">{admin.email[0].toUpperCase()}</span>
            <span className="truncate">{admin.email}</span>
          </div>
          <button disabled={pending} onClick={()=>confirmation.current.showModal()} className="ml-auto sm:ml-2 flex shrink-0 items-center gap-2 text-sm font-semibold rounded-lg border border-white/15 px-3 py-2 hover:bg-white/10"><LogOut size={16}/>Sign out</button>
        </div>
        {error && <p className="wrap text-red-300" role="alert">{error}</p>}
      </header>
      <Outlet/>
    </div>
  </div>
}
