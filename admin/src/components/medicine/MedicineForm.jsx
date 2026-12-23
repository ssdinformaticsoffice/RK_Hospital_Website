import { useEffect, useRef, useState } from 'react'
import { api } from '../../services/api'
import { notify } from '../../services/notifications'

export const imageUrl = path => new URL(path, new URL(api.defaults.baseURL, location.origin)).href
export const today = () => new Date(Date.now()+330*60000).toISOString().slice(0,10)
const textFields = [
  ['name','Medicine name',160,true], ['pack','Pack size',100,true],
  ['manufacturer','Manufacturer',200,true], ['brand','Brand',150],
  ['composition','Composition',500],
]
const numbers = [['stock','Stock (packs)'],['purchasePrice','Purchase price'],['sellingPrice','Selling price'],['mrp','MRP']]
export default function MedicineForm({item,categories,close,saved}) {
  const modal = useRef(null)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [category,setCategory] = useState(categories.find(c=>c._id===item.categoryId))
  const [image,setImage] = useState(item.image || '')
  const [file,setFile] = useState(null)
  const [preview,setPreview] = useState('')
  useEffect(()=>{ modal.current.showModal() },[])
  useEffect(()=>{
    if(!file) { setPreview(''); return }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return ()=>URL.revokeObjectURL(url)
  },[file])

  async function submit(event) {
    event.preventDefault()
    if(busy) return
    const data = Object.fromEntries(new FormData(event.currentTarget))
    for(const [key] of numbers) data[key] = Number(data[key])
    for(const [key,value] of Object.entries(data)) if(typeof value==='string') data[key]=value.trim()
    if(!data.name || !data.pack || !data.manufacturer) return setError('Enter a name, pack size and manufacturer.')
    if(data.sellingPrice>data.mrp) return setError('Selling price cannot exceed MRP.')
    if(data.status==='published' && data.expiryDate<today()) return setError('Expired medicines can only be saved as drafts.')
    if(file && file.size>5*1024*1024) return setError('Choose an image up to 5 MB.')
    setError('')
    setBusy(true)
    try {
      data.image=image
      if(file) {
        const body = new FormData()
        body.append('image',file)
        const result = await api.post('/uploads/medicines',body)
        data.image=result.src
        setImage(result.src)
        setFile(null)
      }
      if(item.id) {
        const changes = Object.fromEntries(Object.entries(data).filter(([key,value])=>value!==(item[key]??'')))
        if(Object.keys(changes).length) await api.patch('/medicines/'+item.id,changes)
        else return close()
      } else await api.post('/medicines',data)
      saved(item.id?'Medicine updated.':'Medicine added.')
    } catch(e) {
      const message=e.response?.data?.error || 'Could not save. Check your connection and try again.'
      setError(message)
      notify.error(message)
      setBusy(false)
    }
  }
  return <dialog ref={modal} aria-labelledby="medicine-title" onCancel={e=>{if(busy)e.preventDefault()}} onClose={close}
    className="m-auto w-[94%] max-w-3xl max-h-[92dvh] rounded-2xl border border-white/15 bg-[#123247] text-white backdrop:bg-slate-950/75">
    <form onSubmit={submit}>
      <h2 id="medicine-title" className="px-6 pt-6 text-xl font-bold">{item.id?'Edit medicine':'Add medicine'}</h2>
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2 p-6">
        {textFields.map(([key,label,max,required])=><label key={key}>{label}{required?' *':''}
          <input className="med-input" name={key} defaultValue={item[key]} maxLength={max} required={required}/>
        </label>)}
        <label>Category *
          <select className="med-input" required name="categoryId" value={category?._id || ''} onChange={e=>setCategory(categories.find(c=>c._id===e.target.value))}>
            <option value="">Select category</option>
            {categories.map(c=><option key={c._id} value={c._id}>{c.name}{c.visible?'':' (hidden)'}</option>)}
          </select>
        </label>
        {numbers.map(([key,label])=><label key={key}>{label}{key==='stock'?'':' (INR)'} *
          <input className="med-input" name={key} type="number" step={key==='stock'?1:0.01} min="0" max={key==='stock'?Number.MAX_SAFE_INTEGER:99999999} required defaultValue={item[key]}/>
        </label>)}
        <label>Expiry date *<input type="date" name="expiryDate" className="med-input" required defaultValue={item.expiryDate}/></label>
        <label>Status<select className="med-input" name="status" defaultValue={item.status || 'draft'}>
          <option value="draft">Draft</option><option value="published">Published</option>
        </select></label>
        {category && !category.visible && <p className="sm:col-span-2 text-sm text-amber-200">This category is hidden. Published medicines in it will stay off the public catalogue.</p>}
        <label className="sm:col-span-2">Description<textarea name="description" className="med-input" maxLength={1500} defaultValue={item.description}/></label>
        <label className="min-w-0">Image (JPG, PNG or WebP up to 5 MB)
          <input type="file" className="med-input" accept="image/jpeg,image/png,image/webp" onChange={e=>setFile(e.target.files[0] || null)}/>
        </label>
        {(preview||image) && <div className="flex gap-3 items-center">
          <img src={preview || imageUrl(image)} alt="Medicine preview" className="size-20 bg-white rounded-lg object-contain"/>
          <button type="button" className="text-rose-200 text-sm" onClick={e=>{e.currentTarget.form.querySelector('[type=file]').value='';setFile(null);setImage('')}}>Remove image</button>
        </div>}
      </fieldset>
      <div className="sticky bottom-0 bg-[#123247] border-t border-white/10 p-4">
        {error && <p role="alert" className="text-rose-200 mb-2">{error}</p>}
        <div className="flex justify-end gap-5">
          <button type="button" disabled={busy} onClick={close}>Cancel</button>
          <button className="primary" disabled={busy}>{busy?'Saving...':'Save medicine'}</button>
        </div>
      </div>
    </form>
  </dialog>
}
