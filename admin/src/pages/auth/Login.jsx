import { useState } from 'react'
import { Mail, LockKeyhole, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react'
import Brand from '../../components/common/Brand'
import { api } from '../../services/api'

export default function Login({ onLogin, notice }) {
  const [show,setShow] = useState(false)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const { email, password } = event.currentTarget.elements
    setBusy(true)
    setError('')
    try {
      const {token} = await api.post('/login', {email:email.value.trim(), password:password.value})
      sessionStorage.setItem('rk_admin_token', token)
      const result = await api.get('/me')
      onLogin(result.admin)
    } catch (e) {
      sessionStorage.removeItem('rk_admin_token')
      const status = e.response?.status
      setError(status === 429 ? 'Too many attempts. Please try again in 15 minutes.' :
        e.config?.url === '/me' ? 'Session could not be confirmed. Please sign in again.' :
        [400,401].includes(status) ? 'Check your email and password.' : 'Sign-in unavailable. Please try again.')
    } finally { setBusy(false) }
  }
  return <main className="grid min-h-dvh bg-white lg:grid-cols-2">
    <section className="cover flex flex-col justify-between p-6 text-white sm:p-12 lg:p-[5vw]">
      <Brand/>
      <div className="hidden lg:block">
        <div className="mb-5 h-1 w-14 bg-orange-400"/>
        <h2 className="text-5xl xl:text-6xl font-bold leading-[1.09] tracking-tight">Hospital<br/>administration<span className="text-orange-400">.</span></h2>
        <p className="mt-6 text-teal-100">Akbarpur, Ambedkar Nagar</p>
      </div>
    </section>
    <section className="flex items-center justify-center px-6 py-12">
      <form onSubmit={submit} className="w-full max-w-sm">
        <div className="eyebrow"><ShieldCheck size={18}/> Staff access</div>
        <h1 className="mt-5 text-4xl font-bold tracking-tight">Welcome back</h1>
        <p className="mt-3 mb-9 text-slate-500">Sign in with your administrator account.</p>
        {notice && <p role="status" className="mb-4 text-sm text-emerald-800">{notice}</p>}
        <label htmlFor="email">Email address</label>
        <div className="field"><Mail/><input id="email" name="email" type="email" autoComplete="username" placeholder="Enter your email" required maxLength={254}/></div>
        <label htmlFor="password">Password</label>
        <div className="field"><LockKeyhole/><input id="password" name="password" autoComplete="current-password" type={show?'text':'password'} placeholder="Enter your password" required/>
          <button type="button" onClick={()=>setShow(!show)} aria-label={show?'Hide password':'Show password'}>{show?<EyeOff/>:<Eye/>}</button>
        </div>
        {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
        <button className="primary w-full" disabled={busy}>{busy?'Signing in…':'Sign in'} <ArrowRight size={18}/></button>
      </form>
    </section>
  </main>
}
