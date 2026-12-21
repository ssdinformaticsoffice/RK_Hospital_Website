import { useState } from 'react'
import { api } from '../../services/api'

export default function ChangePassword({onChanged}) {
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [show,setShow]=useState(false)
  async function submit(event) {
    event.preventDefault()
    if(busy)return
    const {currentPassword,newPassword,confirmPassword}=Object.fromEntries(new FormData(event.currentTarget))
    if(newPassword!==confirmPassword)return setError('New passwords do not match.')
    if(newPassword===currentPassword)return setError('Choose a different password.')
    if(!newPassword.trim() || new Blob([newPassword]).size>72)return setError('Use a non-blank password up to 72 bytes.')
    setBusy(true)
    setError('')
    try {
      await api.post('/change-password',{currentPassword,newPassword})
      onChanged()
    } catch(e) {
      setError(e.response?.data?.error || 'Could not confirm the change. Please try signing in again.')
      setBusy(false)
    }
  }
  return <main className="wrap py-9">
    <div className="eyebrow">Account</div>
    <h1 className="mt-1 mb-6 text-3xl font-bold">Change password</h1>
    <form className="panel max-w-xl" onSubmit={submit}>
      <fieldset disabled={busy} className="space-y-5">
        <p className="text-sm text-slate-300">Use at least 12 characters and no more than 72 bytes. You will need to sign in again after saving.</p>
        {[['currentPassword','Current password'],['newPassword','New password'],['confirmPassword','Confirm new password']].map(([key,label])=>
          <label key={key} className="block">{label}
            <input className="med-input" required minLength={12} name={key} type={show?'text':'password'} autoComplete={key==='currentPassword'?'current-password':'new-password'}/>
          </label>)}
        <label className="flex gap-3 items-center"><input type="checkbox" className="size-5 accent-emerald-500" checked={show} onChange={e=>setShow(e.target.checked)}/>Show passwords</label>
        {error && <p role="alert" className="text-rose-200">{error}</p>}
        <button className="primary">{busy?'Saving...':'Change password'}</button>
      </fieldset>
    </form>
  </main>
}
