import { useEffect, useRef, useState } from 'react'
import { Plus, Trash2, Pencil } from 'lucide-react'
import { api } from '../services/api'
import { useResource } from './medical/useResource'
import { notify } from '../services/notifications'

const imageUrl = path => new URL(path,new URL(api.defaults.baseURL,location.origin)).href
const button = 'inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10'

function ImageDialog({item,remove,close,saved}) {
  const dialog = useRef(null)
  const picker = useRef(null)
  const [photo,setPhoto] = useState(item.src || '')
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
    const path='/gallery/'+item._id
    const fields=new FormData(event.currentTarget)
    const data=Object.fromEntries(Array.from(fields,([key,value])=>[key,value.trim()]))
    if(!remove && (!data.title || !data.category || data.category.toLowerCase()==='all'))return setError('Enter a title and category. All is reserved for filtering.')
    if(!remove && !file && !photo)return setError('Select an image.')
    setBusy(true)
    setError('')
    try {
      if(remove) {
        await api.delete(path)
        return saved('Image deleted.')
      }
      data.visible=fields.has('visible')
      data.order=Number(data.order)
      data.src=photo
      if(file) {
        const body=new FormData()
        body.append('image',file)
        const {src}=await api.post('/uploads/gallery',body)
        data.src=src
        setPhoto(src)
        setFile(null)
        picker.current.value=''
      }
      if(item._id) {
        const changes=Object.fromEntries(Object.entries(data).filter(([k,v])=>v!==item[k]))
        if(!Object.keys(changes).length)return close()
        await api.patch(path,changes)
      } else await api.post('/gallery',data)
      saved(item._id?'Image updated.':'Image added.')
    } catch(e) {
      const message=e.response?.data?.error || 'Could not save changes. Please retry.'
      setError(message)
      notify.error(message)
      setBusy(false)
    }
  }
  return <dialog ref={dialog} onCancel={e=>{if(busy)e.preventDefault()}} onClose={close} aria-labelledby="gallery-title"
    className="m-auto max-h-[92dvh] w-[94%] max-w-xl rounded-2xl border border-white/15 bg-[#123247] text-white backdrop:bg-slate-950/75">
    <form onSubmit={submit}>
      <h2 id="gallery-title" className="px-6 pt-6 text-xl font-bold">{remove?'Delete gallery entry?':item._id?'Edit image':'Add image'}</h2>
      {remove?<p className="p-6 break-words">Remove &ldquo;{item.title}&rdquo; from the gallery? This deletes the entry. The uploaded file remains on the server.</p>:
        <fieldset disabled={busy} className="grid gap-4 p-6 sm:grid-cols-2">
          {(preview||photo) && <img alt="Image preview" className="sm:col-span-2 w-full h-44 rounded-xl object-contain bg-black/25" src={preview||imageUrl(photo)}/>}
          <label className="sm:col-span-2 min-w-0">Image (JPG, PNG or WebP up to 5 MB)
            <input ref={picker} type="file" className="med-input" accept="image/jpeg,image/png,image/webp" onChange={selectPhoto}/>
            <span className="mt-2 block text-xs text-slate-300">Upload only images approved for public access. Hidden images still have a public file URL.</span>
          </label>
          <label className="sm:col-span-2">Title *<input className="med-input" name="title" required maxLength={150} defaultValue={item.title}/></label>
          <label>Category *<input className="med-input" name="category" list="gallery-categories" required maxLength={60} defaultValue={item.category}/></label>
          <label>Display order<input className="med-input" name="order" type="number" min="0" max="9999" required defaultValue={item.order??0}/></label>
          <label className="sm:col-span-2">Caption<textarea className="med-input" name="caption" maxLength={500} defaultValue={item.caption}/></label>
          <label className="sm:col-span-2 flex gap-3 items-center"><input className="size-5 accent-emerald-500" type="checkbox" name="visible" defaultChecked={item.visible}/>Show in public gallery</label>
        </fieldset>}
      <div className="sticky bottom-0 bg-[#123247] border-t border-white/10 p-5">
        {error && <p role="alert" className="mb-3 text-rose-200">{error}</p>}
        <div className="flex justify-end gap-4">
          <button type="button" onClick={close} disabled={busy}>Cancel</button>
          <button disabled={busy} className={remove?'rounded-xl bg-rose-700 px-4 py-3 font-semibold':'primary'}>{busy?'Please wait...':remove?'Confirm delete':'Save image'}</button>
        </div>
      </div>
    </form>
  </dialog>
}

export default function GalleryManagement() {
  const {data,loading,refresh}=useResource('/gallery')
  const [editor,setEditor]=useState(null)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  function saved(message) {
    setEditor(null)
    notify.success(message)
    setError('')
    refresh()
  }
  async function toggle(item) {
    setBusy(true)
    try {
      await api.patch('/gallery/'+item._id,{visible:!item.visible})
      saved(item.visible?'Image hidden.':'Image published.')
    } catch {setError('Could not change visibility. Please retry.');notify.error('Could not change visibility. Please retry.')}
    finally {setBusy(false)}
  }
  const categories=new Set(['Facilities','Consultations','Surgery',...(data?.items||[]).map(i=>i.category)])
  return <main className="wrap py-9">
    <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
      <div><div className="eyebrow">Hospital</div><h1 className="mt-1 text-3xl font-bold">Gallery</h1></div>
      <button className="primary" disabled={!data||busy} onClick={()=>setEditor({item:{}})}><Plus size={18}/>Add image</button>
    </div>
    <datalist id="gallery-categories">{[...categories].map(c=><option key={c} value={c}/>)}</datalist>
    {error && <p className="mb-4 text-rose-200" role="alert">{error}</p>}
    {!data?loading:!data.items.length?<p className="panel">No gallery images yet.</p>:
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {data.items.map(item=><article className="panel min-w-0 flex flex-col gap-3" key={item._id}>
          <img src={imageUrl(item.src)} alt={item.title} loading="lazy" className="w-full aspect-[3/2] rounded-xl object-cover"/>
          <div className="text-sm text-slate-300">{item.visible?'Visible':'Hidden'} &middot; Order {item.order}</div>
          <div className="break-words"><strong className="text-lg">{item.title}</strong>
            <p className="text-emerald-200">{item.category}</p>
            <p className="text-sm text-slate-300">{item.caption}</p>
          </div>
          <div className="mt-auto flex flex-wrap gap-2 border-t border-white/10 pt-4">
            <button className={button} disabled={busy} onClick={()=>toggle(item)}>{item.visible?'Hide':'Show'}</button>
            <button className={button} disabled={busy} onClick={()=>setEditor({item})}><Pencil size={15}/>Edit</button>
            <button className={button+' text-rose-200'} disabled={busy} onClick={()=>setEditor({item,remove:true})}><Trash2 size={15}/>Delete</button>
          </div>
        </article>)}
      </div>}
    {editor && <ImageDialog {...editor} close={()=>setEditor(null)} saved={saved}/>}
  </main>
}
