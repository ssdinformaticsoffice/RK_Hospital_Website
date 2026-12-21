import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { api } from '../../services/api'

const labels = {stock:'Stock',purchasePrice:'Purchase price',sellingPrice:'Selling price',mrp:'MRP'}
const money = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'})
const date = new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'medium',timeZone:'Asia/Kolkata'})
function format(key,value) {
  if(value == null) return 'Not set'
  return key==='stock' ? value+' packs' : money.format(value)
}

function History({item}) {
  const [filter,setFilter] = useState({page:1})
  const [data,setData] = useState(null)
  const [error,setError] = useState(false)
  useEffect(()=>{
    const controller=new AbortController()
    setData(null)
    setError(false)
    api.get('/medicines/'+item.id+'/history',{params:{...filter,limit:20},signal:controller.signal})
      .then(result=>{if(!controller.signal.aborted)setData(result)})
      .catch(()=>{if(!controller.signal.aborted)setError(true)})
    return ()=>controller.abort()
  },[item.id,filter])
  return <>
    <select className="med-input" aria-label="Filter history" value={filter.field||''}
      onChange={e=>setFilter({page:1,field:e.target.value||undefined})}>
      <option value="">All changes</option>
      {Object.entries(labels).map(([key,label])=><option key={key} value={key}>{label}</option>)}
    </select>
    {error ? <p role="alert" className="py-5">Could not load history. <button className="underline" onClick={()=>setFilter({...filter})}>Retry</button></p> :
      !data ? <p className="py-5" role="status">Loading history...</p> : <>
        {!data.items.length && <p className="py-5">No changes recorded.</p>}
        <ol className="divide-y divide-white/10 text-sm">
          {data.items.map(row=><li key={row._id} className="py-4">
            <div className="flex flex-wrap justify-between gap-2">
              <b>{labels[row.field]}</b>
              <span>{format(row.field,row.oldValue)} &rarr; <strong className="text-emerald-200">{format(row.field,row.newValue)}</strong></span>
            </div>
            <div className="mt-2 flex flex-wrap justify-between gap-1 text-xs text-slate-300">
              <span className="break-all">{row.adminEmail}</span>
              <time dateTime={row.changedAt}>{date.format(new Date(row.changedAt))} IST</time>
            </div>
          </li>)}
        </ol>
        {(data.hasMore || filter.page>1) && <div className="flex justify-between pt-4 text-sm">
          <button disabled={filter.page===1} onClick={()=>setFilter({...filter,page:filter.page-1})}>Previous</button>
          Page {filter.page}
          <button disabled={!data.hasMore} onClick={()=>setFilter({...filter,page:filter.page+1})}>Next</button>
        </div>}
      </>}
  </>
}

export default function QuickUpdate({item,mode,close,saved}) {
  const modal=useRef(null)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const stock=mode==='Stock'
  const keys=stock?['stock']:['purchasePrice','sellingPrice','mrp']
  useEffect(()=>{modal.current.showModal()},[])
  async function submit(event) {
    event.preventDefault()
    if(busy)return
    const form=new FormData(event.currentTarget)
    const values=Object.fromEntries(keys.map(k=>[k,Number(form.get(k))]))
    if(!stock && values.sellingPrice>values.mrp)return setError('Selling price cannot exceed MRP.')
    const changes=Object.fromEntries(keys.filter(k=>values[k]!==item[k]).map(k=>[k,values[k]]))
    if(!Object.keys(changes).length)return setError('No values changed.')
    setBusy(true)
    setError('')
    try {
      await api.patch('/medicines/'+item.id,changes)
      saved(mode+' updated for '+item.name+'.')
    } catch(e) {
      setError(e.response?.data?.error || 'Could not save. Please try again.')
      setBusy(false)
    }
  }
  return <dialog ref={modal} onCancel={e=>{if(busy)e.preventDefault()}} onClose={close} aria-labelledby="quick-title"
    className="m-auto w-[94%] max-w-lg max-h-[90dvh] rounded-2xl border border-white/15 bg-[#123247] text-white backdrop:bg-slate-950/75">
    <div className="sticky top-0 flex items-start justify-between gap-4 bg-[#123247] border-b border-white/10 p-5">
      <div className="min-w-0"><h2 id="quick-title" className="font-bold text-xl">{mode==='History'?'Change history':stock?'Update stock':'Update prices'}</h2>
        <p className="mt-1 break-words text-sm text-slate-300">{item.name} &middot; {item.pack}</p></div>
      <button className="p-2" aria-label="Close" disabled={busy} onClick={close}><X size={20}/></button>
    </div>
    <div className="p-5">
      {mode==='History'?<History item={item}/>:<form className="space-y-4" onSubmit={submit}>
        {keys.map(key=><label key={key} className="block">
          {stock?'New total stock (packs)':labels[key]+' (INR)'}
          <span className="block text-xs text-slate-300 mt-1">Current: {format(key,item[key])}</span>
          <input name={key} className="med-input" required type="number" min="0" step={stock?1:0.01} max={stock?Number.MAX_SAFE_INTEGER:99999999} defaultValue={item[key]} disabled={busy}/>
        </label>)}
        {error && <p role="alert" className="text-rose-200">{error}</p>}
        <div className="flex justify-end gap-5">
          <button type="button" onClick={close} disabled={busy}>Cancel</button>
          <button className="primary" disabled={busy}>{busy?'Saving...':'Save changes'}</button>
        </div>
      </form>}
    </div>
  </dialog>
}
