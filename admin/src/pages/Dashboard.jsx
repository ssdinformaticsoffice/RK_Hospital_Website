import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { RefreshCw, Pill, PackageOpen, Clock3, TriangleAlert, CalendarCheck } from 'lucide-react'

import { api } from '../services/api'
import { notify } from '../services/notifications'

const reminders = {empty:'No active medicines', never_reviewed:'First review pending', current:'Review complete',
  due_tomorrow:'Review due tomorrow', due_today:'Review due today', overdue:'Review overdue'}
const fields = {stock:'Stock',mrp:'MRP',sellingPrice:'Selling price',purchasePrice:'Purchase price'}
const format = (value,field) => value == null ? '—' : field === 'stock' ? value : '₹' + value.toFixed(2)
const date = value => new Date(value).toLocaleDateString('en-IN',{day:'numeric', month:'short',year:'numeric',timeZone:'Asia/Kolkata'})

export default function Dashboard() {
  const [data,setData] = useState(null)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  async function refresh() {
    setBusy(true)
    setError('')
    try { setData(await api.get('/dashboard/stats')) }
    catch { setError('Could not refresh dashboard data. Try again.'); notify.error('Could not refresh dashboard data. Try again.') }
    finally { setBusy(false) }
  }
  useEffect(() => { refresh() }, [])
  const {medicines:m,weeklyReview:r,enquiries:e} = data || {}
  return <>
    <main className="wrap py-9">
      <div className="mb-7 flex items-center justify-between">
        <div><div className="eyebrow">Administration</div><h1 className="mt-1 text-3xl font-bold tracking-tight">Dashboard</h1></div>
        <button className="primary" onClick={refresh} disabled={busy}><RefreshCw size={16} className={busy?'animate-spin':''}/>Refresh</button>
      </div>
      {error && <p role="alert" className="mb-5 text-red-300">{error}</p>}
      {!data && busy && <p role="status">Loading dashboard…</p>}
      {data && <>
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-5">
          {[[Pill,'Total medicines',m.total,'text-emerald-300'],[TriangleAlert,'Low stock',m.lowStock,'text-amber-300'],
            [PackageOpen,'Out of stock',m.outOfStock,'text-rose-300'],[Clock3,'Expired',m.expired,'text-slate-300']].map(([Icon,label,value,color]) =>
            <div className="panel" key={label}><Icon className={color}/><strong className="block text-3xl mt-5">{value}</strong><span className="text-sm text-slate-300">{label}</span></div>)}
        </section>
        <div className="mt-5 grid gap-5 lg:grid-cols-[2fr_1fr]">
          <section className="panel min-w-0">
            <h2>Recent stock &amp; price changes</h2>
            {!data.recentUpdates.length && <p className="py-8 text-slate-300">No changes recorded yet.</p>}
            {data.recentUpdates.map(u=><div key={u._id} className="flex justify-between gap-3 border-b border-white/10 py-4 text-sm last:border-0">
              <div className="min-w-0 break-words"><b>{u.name || 'Archived medicine'}</b><p className="text-slate-300">{u.pack} &middot; {fields[u.field]}</p></div>
              <div className="text-right"><b>{format(u.oldValue,u.field)} &rarr; {format(u.newValue,u.field)}</b><p className="text-slate-300">{date(u.changedAt)}</p></div>
            </div>)}
          </section>
          <aside className="space-y-5">
            <section className="panel"><h2>Weekly review</h2>
              <p className={'flex items-center gap-2 font-semibold '+(['current','empty'].includes(r.status)?'text-emerald-300':'text-amber-300')}><CalendarCheck size={20}/>{reminders[r.status]}</p>
              {r.dueDate && <p className="mt-3 text-sm">Due {date(r.dueDate)}</p>}
              <Link className="inline-block mt-4 text-sm font-semibold text-emerald-200 hover:underline" to="/catalogue-reviews">Open weekly reviews &rarr;</Link>
            </section>
            <section className="panel"><h2>Enquiries &middot; {e.total}</h2>
              {[[ 'New',e.new ],['In progress',e.in_progress],['Resolved',e.resolved]].map(([key,value])=><p key={key} className="flex justify-between py-2 text-sm">{key}<b>{value}</b></p>)}
            </section>
          </aside>
        </div>
      </>}
    </main>
  </>
}




