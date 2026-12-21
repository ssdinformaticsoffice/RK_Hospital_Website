import { useState } from 'react'
import { api } from '../../services/api'
import { useResource, timestamp } from './useResource'

const fields = [
  ['licence','Pharmacy licence number',160],
  ['pharmacist','Registered pharmacist',150],
  ['premises','Licensed premises address',500],
  ['workingHours','Working hours',300],
]

export default function PharmacyDetails() {
  const {data,refresh,loading} = useResource('/pharmacy')
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [notice,setNotice] = useState('')
  async function save(event) {
    event.preventDefault()
    if(busy)return
    setNotice('')
    const form = new FormData(event.currentTarget)
    const pharmacy = Object.fromEntries(fields.map(([key])=>[key,form.get(key).trim()]))
    if(Object.values(pharmacy).some(value=>!value))return setError('Fill in all four fields.')
    const action = event.nativeEvent.submitter?.value==='publish'?'publish':'draft'
    setBusy(true)
    setError('')
    try {
      await api.put('/pharmacy',{action,pharmacy})
      setNotice(action==='publish'?'Pharmacy details published.':'Draft saved. Published details are unchanged.')
      refresh()
    } catch {
      setError('Could not save pharmacy details. Please try again.')
    } finally { setBusy(false) }
  }
  return <main className="wrap py-9">
    <div className="eyebrow">Medical store</div>
    <h1 className="mt-1 mb-6 text-3xl font-bold">Pharmacy details</h1>
    {notice && <p className="text-emerald-200 mb-4" role="status">{notice}</p>}
    {!data?loading:<div className="grid gap-5 xl:grid-cols-[3fr_2fr] items-start">
      <form className="panel" onSubmit={save} onChange={()=>setNotice('')}>
        <h2>{data.draft?'Edit saved draft':'Edit details'}</h2>
        <fieldset className="space-y-4" disabled={busy}>
          {fields.map(([key,label,max])=>{
            const Input = max>200?'textarea':'input'
            return <label key={key} className="block">{label}
              <Input className="med-input" name={key} required maxLength={max} defaultValue={(data.draft||data.published)?.[key] || ''}/>
            </label>
          })}
          {error && <p role="alert" className="text-rose-200">{error}</p>}
          <div className="flex gap-3 flex-wrap">
            <button className="rounded-xl border border-white/25 px-4 py-3 text-sm" value="draft">Save draft</button>
            <button className="primary" value="publish">Publish details</button>
          </div>
        </fieldset>
      </form>
      <aside className="panel">
        <h2>Published details</h2>
        {data.published?<><p className="text-sm text-emerald-200">{timestamp(data.publishedAt)}</p>
          <dl>{fields.map(([key,label])=><div key={key} className="mt-5">
            <dt className="text-sm text-slate-300">{label}</dt>
            <dd className="mt-1 whitespace-pre-wrap break-words">{data.published[key]}</dd>
          </div>)}</dl></>:<p>No details published yet.</p>}
      </aside>
    </div>}
  </main>
}
