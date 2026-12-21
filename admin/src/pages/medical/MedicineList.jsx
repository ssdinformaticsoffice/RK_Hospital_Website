import QuickUpdate from '../../components/medicine/QuickUpdate'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pill, Plus, Pencil } from 'lucide-react'
import MedicineForm, { imageUrl, today } from '../../components/medicine/MedicineForm'
import { api } from '../../services/api'

const money = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'})
export default function MedicineList() {
  const [data,setData] = useState(null)
  const [revision,reload] = useState(0)
  const [quick,setQuick] = useState(null)
  const [editor,setEditor] = useState(null)
  const [error,setError] = useState(false)
  const [notice,setNotice] = useState('')
  const [query,setQuery] = useState('')
  const [category,setCategory] = useState('')
  const [status,setStatus] = useState('')
  const [page,setPage] = useState(1)
  useEffect(()=>{
    const controller = new AbortController()
    const options = {signal:controller.signal}
    setData(null)
    setError(false)
    Promise.all([api.get('/medicines',options),api.get('/categories',options)])
      .then(([catalogue,categories])=>{
        if(!controller.signal.aborted) setData({items:catalogue.medicines,categories:categories.items})
      }).catch(()=>{if(!controller.signal.aborted)setError(true)})
    return ()=>controller.abort()
  },[revision])
  if(!data) return <main className="wrap py-9">{error?
    <p role="alert">Could not load medicines. <button className="underline" onClick={()=>reload(n=>n+1)}>Retry</button></p>:
    <p role="status">Loading medicines...</p>}</main>

  const term=query.trim().toLowerCase()
  const rows=data.items.filter(m=>(!category || m.categoryId===category) && (!status || status===m.status) &&
    [m.name,m.brand,m.manufacturer,m.composition].some(s=>s?.toLowerCase().includes(term)))
  const pages=Math.max(1,Math.ceil(rows.length/20))
  const current=Math.min(page,pages)
  const visible=new Set(data.categories.filter(c=>c.visible).map(c=>c._id))
  const date=today()
  function saved(message) {
    setQuick(null)
    setEditor(null)
    setNotice(message)
    reload(n=>n+1)
  }
  return <main className="wrap py-9">
    <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
      <div><div className="eyebrow">Medical store</div><h1 className="mt-1 text-3xl font-bold">Medicines</h1></div>
      {data.categories.length?<button className="primary" onClick={()=>setEditor({})}><Plus size={18}/>Add medicine</button>:
        <Link className="primary" to="/categories">Create a category first</Link>}
    </div>
    <section className="panel">
      {notice && <p role="status" className="text-emerald-200 mb-3">{notice}</p>}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr]" onChange={()=>setPage(1)}>
        <input type="search" className="med-input sm:col-span-2 xl:col-span-1" aria-label="Search medicines" placeholder="Search name, brand, manufacturer or composition" value={query} onChange={e=>setQuery(e.target.value)}/>
        <select className="med-input" aria-label="Filter category" value={category} onChange={e=>setCategory(e.target.value)}>
          <option value="">All categories</option>
          {data.categories.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select className="med-input" aria-label="Filter status" value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="">All statuses</option><option value="draft">Draft</option><option value="published">Published</option>
        </select>
      </div>
      <p className="py-5 text-sm text-slate-300">{rows.length ? rows.length+' results' : 'No matching medicines.'}</p>
      {rows.slice((current-1)*20,current*20).map(m=><article key={m.id} className="border-t border-white/10 py-5 text-sm flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-3 flex-1 min-w-0 basis-56">
          {m.image?<img src={imageUrl(m.image)} alt="" loading="lazy" className="size-14 shrink-0 object-contain bg-white rounded-xl"/>:<Pill className="text-emerald-300 shrink-0"/>}
          <div className="min-w-0 break-words">
            <strong className="text-base">{m.name}</strong>
            <p className="text-slate-300">{m.category} / {m.pack}</p>
            <span className={m.status==='draft'?'text-slate-300':'text-emerald-300'}>{m.status==='draft'?'Draft':'Published'}</span>
            {!visible.has(m.categoryId) && <span className="text-amber-200"> / Category hidden</span>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-4 w-full xl:w-auto">
          {[['Purchase',m.purchasePrice],['Selling',m.sellingPrice],['MRP',m.mrp]].map(([label,value])=>
            <div key={label}><p className="text-slate-300">{label}</p>{money.format(value)}</div>)}
          <div><p className="text-slate-300">Stock</p><b className={m.stock===0?'text-rose-300':m.stock<=10?'text-amber-300':''}>{m.stock} packs</b></div>
        </div>
        <p className={m.expiryDate<date?'text-rose-300':'text-slate-300'}>{m.expiryDate<date?'Expired':'Expires'} {m.expiryDate}</p>
        <div className="flex flex-wrap gap-2 text-sm">
          {['Stock','Prices','History'].map(mode=><button key={mode} className="rounded-lg border border-white/20 px-3 py-2 text-emerald-200 hover:bg-white/10" onClick={()=>setQuick({item:m,mode})}>{mode}</button>)}
          <button className="flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 hover:bg-white/10" onClick={()=>setEditor(m)}><Pencil size={16}/>Edit</button>
        </div>
      </article>)}
      {pages>1 && <div className="flex justify-between text-sm mt-4">
        <button disabled={current===1} onClick={()=>setPage(current-1)}>Previous</button>Page {current} of {pages}
        <button disabled={current===pages} onClick={()=>setPage(current+1)}>Next</button>
      </div>}
    </section>
    {quick && <QuickUpdate {...quick} close={()=>setQuick(null)} saved={saved}/> }
    {editor && <MedicineForm item={editor} categories={data.categories} close={()=>setEditor(null)} saved={saved}/>}
  </main>
}

