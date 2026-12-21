import { useEffect, useState } from 'react'
import { api } from '../services/api'

function display(key,value) {
  if (key === 'visible') return value ? 'Visible' : 'Hidden'
  if (key === 'reviewedAt') return new Date(value).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})
  if (key === 'status') return value?.replaceAll('_',' ')
  return value ?? '-'
}

export default function Records({section}) {
  const [page,setPage] = useState(1)
  const [data,setData] = useState(null)
  const [error,setError] = useState(false)
  const [retry,setRetry] = useState(0)
  const {path,label,columns,group} = section
  useEffect(()=>{
    const controller = new AbortController()
    setData(null)
    setError(false)
    api.get('/'+path,{signal:controller.signal,params:path==='enquiries'?{page}:undefined})
      .then(result=>{if(!controller.signal.aborted) setData(result)})
      .catch(()=>{if(!controller.signal.aborted) setError(true)})
    return ()=>controller.abort()
  },[path,page,retry])
  const rows = data?.items ?? data?.medicines ?? []
  return <main className="wrap py-9">
    <div className="eyebrow">{group}</div>
    <h1 className="mt-1 mb-7 text-3xl font-bold tracking-tight">{label}</h1>
    <section className="panel">
      {error ? <div role="alert">Unable to load records. <button className="underline" onClick={()=>setRetry(n=>n+1)}>Retry</button></div>
        : !data ? <p role="status">Loading records...</p>
        : !rows.length ? <p>No records yet.</p>
        : <div className="overflow-x-auto"><table className="w-full text-left text-sm">
          <thead><tr>{columns.map(key=><th key={key} className="px-3 py-4 bg-white/5 text-emerald-200 capitalize">{key.replace(/([A-Z])/g,' $1')}</th>)}</tr></thead>
          <tbody>{rows.map(row=><tr key={row.id || row._id} className="border-b border-white/10 hover:bg-white/5">
            {columns.map(key=><td key={key} className="px-3 py-4 max-w-xs break-words">{display(key,row[key])}</td>)}
          </tr>)}</tbody>
        </table></div>}
      {data && (page>1 || data.total>data.limit) && <div className="flex justify-between items-center mt-5 text-sm">
        <button className="disabled:opacity-40" disabled={page===1} onClick={()=>setPage(page-1)}>Previous</button>
        Page {page}
        <button className="disabled:opacity-40" disabled={page*data.limit>=data.total} onClick={()=>setPage(page+1)}>Next</button>
      </div>}
    </section>
  </main>
}
