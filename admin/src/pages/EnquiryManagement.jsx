import { useEffect, useState } from 'react'
import { ChevronDown, Search, Phone, Mail } from 'lucide-react'
import { api } from '../services/api'
import { notify } from '../services/notifications'

const labels = {new:'New', in_progress:'In progress', resolved:'Resolved'}
const colors = {new:'bg-sky-400/15 text-sky-200', in_progress:'bg-amber-400/15 text-amber-200', resolved:'bg-emerald-400/15 text-emerald-200'}
const date = new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'})
const control = 'rounded-xl border border-white/20 bg-[#091f2e] px-3 py-3 text-sm focus:outline-emerald-400'

function Details({item, saved}) {
  const [status,setStatus] = useState(item.status)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  async function update() {
    setBusy(true)
    setError('')
    try {
      await api.patch('/enquiries/'+item._id+'/status',{status})
      saved()
    } catch {
      setError('Unable to update status. Please retry.')
      notify.error('Unable to update enquiry status. Please retry.')
      setBusy(false)
    }
  }
  return <div className="rounded-xl bg-[#091f2e] p-5 mb-4">
    <div className="flex flex-wrap gap-4 text-emerald-200">
      <a className="flex items-center gap-2" href={'tel:+91'+item.phone}><Phone size={16}/>{item.phone}</a>
      {item.email && <a className="flex items-center gap-2 break-all" href={'mailto:'+item.email}><Mail size={16}/>{item.email}</a>}
    </div>
    <p className="my-5 whitespace-pre-wrap break-words">{item.message}</p>
    <div className="flex flex-wrap gap-3">
      <select aria-label="Change status" className={control} value={status} disabled={busy} onChange={e=>setStatus(e.target.value)}>
        {Object.entries(labels).map(([key,label])=><option key={key} value={key}>{label}</option>)}
      </select>
      <button className="primary disabled:cursor-default disabled:opacity-50" disabled={busy || status===item.status} onClick={update}>{busy?'Saving...':'Save status'}</button>
    </div>
    {error && <p role="alert" className="mt-3 text-rose-300">{error}</p>}
  </div>
}

export default function Enquiries() {
  const [query,setQuery] = useState('')
  const [params,setParams] = useState({page:1})
  const [data,setData] = useState(null)
  const [open,setOpen] = useState(null)
  const [error,setError] = useState(false)
  useEffect(()=>{
    const controller = new AbortController()
    setError(false)
    setOpen(null)
    setData(null)
    api.get('/enquiries',{params,signal:controller.signal}).then(result=>{
      if(controller.signal.aborted) return
      if(!result.items.length && params.page>1) setParams({...params,page:Math.max(1,Math.ceil(result.total/result.limit))})
      else setData(result)
    }).catch(()=>{if(!controller.signal.aborted) setError(true)})
    return ()=>controller.abort()
  },[params])
  function change(values,message='') {
    if(message) notify.success(message)
    setParams({...params,...values})
  }
  return <main className="wrap py-9">
    <div className="eyebrow">Overview</div>
    <h1 className="mt-1 mb-6 text-3xl font-bold">Enquiries</h1>
    <section className="panel">
      <form className="flex flex-wrap gap-3" onSubmit={e=>{e.preventDefault();change({q:query.trim(),page:1})}}>
        <input className={control+' min-w-0 w-full md:w-auto md:flex-1'} type="search" maxLength={100} aria-label="Search enquiries" placeholder="Name, phone, email or message" value={query} onChange={e=>setQuery(e.target.value)}/>
        <select className={control} aria-label="Filter by status" value={params.status || ''} onChange={e=>change({status:e.target.value || undefined,page:1,q:query.trim()})}>
          <option value="">All statuses</option>
          {Object.entries(labels).map(([key,label])=><option key={key} value={key}>{label}</option>)}
        </select>
        <button className="primary"><Search size={16}/>Search</button>
        <button type="button" className="text-sm text-emerald-200" onClick={()=>{setQuery('');change({page:1,q:'',status:undefined})}}>Reset</button>
      </form>
      <div className="mt-6 text-sm">
        {error ? <p role="alert">Could not load enquiries. <button className="underline" onClick={()=>change({})}>Retry</button></p> :
          !data ? <p role="status">Loading enquiries...</p> : !data.total ? <p>No matching enquiries.</p> : <>
          <p className="mb-3 text-slate-300">{data.total} {data.total===1?'enquiry':'enquiries'}</p>
          {data.items.map(item=><article key={item._id} className="border-t border-white/10">
            <button className="flex w-full items-center gap-3 py-5 text-left hover:text-emerald-200" aria-expanded={open===item._id} onClick={()=>setOpen(open===item._id?null:item._id)}>
              <span className="flex-1 min-w-0"><strong className="block break-words">{item.name}</strong>
                <span className="block truncate text-slate-300">{item.message}</span>
                <span className="text-xs text-slate-400">{date.format(new Date(item.createdAt))}</span>
              </span>
              <span className={'shrink-0 rounded-full px-3 py-1 text-xs font-semibold '+colors[item.status]}>{labels[item.status]}</span>
              <ChevronDown size={18} className={open===item._id?'rotate-180':''}/>
            </button>
            {open===item._id && <Details item={item} saved={()=>change({},'Status updated.')}/>}
          </article>)}
          {data.total>data.limit && <div className="mt-4 flex justify-between">
            <button disabled={params.page===1} onClick={()=>change({page:params.page-1})}>Previous</button>
            Page {params.page} of {Math.ceil(data.total/data.limit)}
            <button disabled={params.page*data.limit>=data.total} onClick={()=>change({page:params.page+1})}>Next</button>
          </div>}
        </>}
      </div>
    </section>
  </main>
}
