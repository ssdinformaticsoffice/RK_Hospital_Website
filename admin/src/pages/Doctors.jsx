import { useEffect, useRef, useState } from 'react'
import { Plus, Stethoscope, Trash2, Pencil, Clock } from 'lucide-react'
import { api } from '../services/api'
import { notify } from '../services/notifications'
import { useResource } from './medical/useResource'

const imageUrl = path => new URL(path,new URL(api.defaults.baseURL,location.origin)).href
const button = 'inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10'

function DoctorDialog({doctor,remove,close,saved}) {
  const dialog = useRef(null)
  const picker = useRef(null)
  const [photo,setPhoto] = useState(doctor.photo || '')
  const [file,setFile] = useState(null)
  const [preview,setPreview] = useState('')
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  useEffect(()=>{dialog.current.showModal()},[])
  useEffect(()=>{
    if(!file){setPreview('');return}
    const url=URL.createObjectURL(file)
    setPreview(url)
    return ()=>URL.revokeObjectURL(url)
  },[file])

  function selectPhoto(event) {
    const selected=event.target.files[0]
    if(!selected)return
    if(!['image/jpeg','image/webp','image/png'].includes(selected.type) || selected.size>5*1024*1024) {
      event.target.value=''
      setFile(null)
      setError('Choose a JPG, PNG or WebP photo up to 5 MB.')
      return
    }
    setError('')
    setFile(selected)
  }

  async function submit(event) {
    event.preventDefault()
    if(busy)return
    const path='/doctors/'+doctor._id
    const fields=new FormData(event.currentTarget)
    const data=Object.fromEntries(Array.from(fields,([key,value])=>[key,value.trim()]))
    if(!remove && (!data.name || !data.speciality))return setError('Enter a name and speciality.')
    setBusy(true)
    setError('')
    try {
      if(remove) {
        await api.delete(path)
        return saved('Doctor deleted.')
      }
      data.visible=fields.has('visible')
      data.order=Number(data.order)
      data.photo=photo
      if(file) {
        const body=new FormData()
        body.append('image',file)
        const {src}=await api.post('/uploads/doctors',body)
        data.photo=src
        setPhoto(src)
        setFile(null)
        picker.current.value=''
      }
      if(doctor._id) {
        const changes=Object.fromEntries(Object.entries(data).filter(([k,v])=>v!==doctor[k]))
        if(!Object.keys(changes).length)return close()
        await api.patch(path,changes)
      } else await api.post('/doctors',data)
      saved(doctor._id?'Doctor updated.':'Doctor added.')
    } catch(e) {
      const message=e.response?.data?.error || 'Could not save changes. Please retry.'
      setError(message)
      notify.error(message)
      setBusy(false)
    }
  }
  return <dialog ref={dialog} onCancel={e=>{if(busy)e.preventDefault()}} onClose={close} aria-labelledby="doctor-title"
    className="m-auto max-h-[92dvh] w-[94%] max-w-xl rounded-2xl border border-white/15 bg-[#123247] text-white backdrop:bg-slate-950/75">
    <form onSubmit={submit}>
      <h2 id="doctor-title" className="px-6 pt-6 text-xl font-bold">{remove?'Delete doctor?':doctor._id?'Edit doctor':'Add doctor'}</h2>
      {remove?<p className="p-6 break-words">Permanently delete the profile for {doctor.name}? To temporarily unpublish it, use Hide instead.</p>:
        <fieldset disabled={busy} className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
            {(preview||photo) && <img alt="Profile preview" className="size-20 rounded-xl object-cover" src={preview||imageUrl(photo)}/>}
            <label className="min-w-0 flex-1 basis-48">Photo (JPG, PNG or WebP up to 5 MB)
              <input ref={picker} type="file" className="med-input" accept="image/jpeg,image/png,image/webp" onChange={selectPhoto}/>
            </label>
            {(preview||photo) && <button type="button" className="text-sm text-rose-200" onClick={()=>{setFile(null);setPhoto('');picker.current.value=''}}>Remove photo</button>}
          </div>
          <label>Doctor name *<input className="med-input" name="name" required maxLength={120} defaultValue={doctor.name}/></label>
          <label>Speciality *<input className="med-input" name="speciality" required maxLength={120} defaultValue={doctor.speciality}/></label>
          <label>Qualification<input className="med-input" name="qualification" maxLength={200} defaultValue={doctor.qualification}/></label>
          <label>Display order<input className="med-input" name="order" type="number" min="0" max="9999" required defaultValue={doctor.order??0}/></label>
          <label className="sm:col-span-2">OPD timings<textarea className="med-input" name="opdTimings" maxLength={500} defaultValue={doctor.opdTimings}/></label>
          <label className="sm:col-span-2 flex gap-3 items-center"><input className="size-5 accent-emerald-500" type="checkbox" name="visible" defaultChecked={doctor.visible}/>Show on website</label>
        </fieldset>}
      <div className="sticky bottom-0 bg-[#123247] border-t border-white/10 p-5">
        {error && <p role="alert" className="mb-3 text-rose-200">{error}</p>}
        <div className="flex justify-end gap-4">
          <button type="button" onClick={close} disabled={busy}>Cancel</button>
          <button disabled={busy} className={remove?'rounded-xl bg-rose-700 px-4 py-3 font-semibold':'primary'}>{busy?'Please wait...':remove?'Confirm delete':'Save doctor'}</button>
        </div>
      </div>
    </form>
  </dialog>
}

export default function Doctors() {
  const {data,loading,refresh}=useResource('/doctors')
  const [editor,setEditor]=useState(null)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  function saved(message) {
    setEditor(null)
    notify.success(message)
    setError('')
    refresh()
  }
  async function toggle(doctor) {
    setBusy(true)
    try {
      await api.patch('/doctors/'+doctor._id,{visible:!doctor.visible})
      saved(doctor.visible?'Doctor hidden.':'Doctor published.')
    } catch {setError('Could not change visibility. Please retry.');notify.error('Could not change visibility. Please retry.')}
    finally {setBusy(false)}
  }
  return <main className="wrap py-9">
    <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
      <div><div className="eyebrow">Hospital</div><h1 className="mt-1 text-3xl font-bold">Doctors</h1></div>
      <button className="primary" disabled={!data||busy} onClick={()=>setEditor({doctor:{}})}><Plus size={18}/>Add doctor</button>
    </div>
    {error && <p className="mb-4 text-rose-200" role="alert">{error}</p>}
    {!data?loading:!data.items.length?<p className="panel">No doctors added yet.</p>:
      <div className="grid gap-5 xl:grid-cols-2">
        {data.items.map(d=><article className="panel min-w-0 flex flex-col gap-4" key={d._id}>
          <div className="flex gap-4 items-center">
            {d.photo?<img src={imageUrl(d.photo)} alt="" className="size-20 shrink-0 rounded-xl object-cover"/>:
              <Stethoscope size={64} className="shrink-0 rounded-xl bg-white/5 p-4 text-emerald-300"/>}
            <div className="min-w-0 break-words">
              <strong className="text-lg">{d.name}</strong><p className="text-emerald-200">{d.speciality}</p>
              <p className="text-sm text-slate-300">{d.qualification}</p>
            </div>
          </div>
          <p className="flex gap-2 text-sm text-slate-200"><Clock size={17} className="shrink-0"/><span className="break-words min-w-0 whitespace-pre-wrap">{d.opdTimings||'OPD timings not listed'}</span></p>
          <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
            <span className="mr-auto text-sm text-slate-300">{d.visible?'Visible':'Hidden'} &middot; Order {d.order}</span>
            <button className={button} disabled={busy} onClick={()=>toggle(d)}>{d.visible?'Hide':'Show'}</button>
            <button className={button} disabled={busy} onClick={()=>setEditor({doctor:d})}><Pencil size={15}/>Edit</button>
            <button className={button+' text-rose-200'} disabled={busy} onClick={()=>setEditor({doctor:d,remove:true})}><Trash2 size={15}/>Delete</button>
          </div>
        </article>)}
      </div>}
    {editor && <DoctorDialog {...editor} close={()=>setEditor(null)} saved={saved}/>}
  </main>
}
