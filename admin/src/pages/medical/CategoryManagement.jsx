import { useEffect, useRef, useState } from 'react'
import { Archive, Eye, EyeOff, Pencil, Plus, Tags } from 'lucide-react'
import { api } from '../../services/api'

const input = 'mt-2 block w-full rounded-xl border border-white/20 bg-[#091f2e] px-3 py-3 font-normal focus:outline-emerald-400'
const action = 'inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2.5 text-sm hover:bg-white/10'
const blank = {name:'', order:0, visible:false}

export default function CategoryManagement() {
  const [items,setItems] = useState(null)
  const [revision,reload] = useState(0)
  const [editor,setEditor] = useState(null)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [notice,setNotice] = useState('')
  const modal = useRef(null)

  useEffect(()=>{
    const controller = new AbortController()
    setItems(null)
    setError('')
    api.get('/categories',{signal:controller.signal})
      .then(({items})=>{if(!controller.signal.aborted) setItems(items)})
      .catch(()=>{if(!controller.signal.aborted) setError('Could not load categories.')})
    return ()=>controller.abort()
  },[revision])

  useEffect(()=>{
    if(editor) modal.current.showModal()
  },[editor])

  function open(item,archive=false) {
    setError('')
    setNotice('')
    setEditor({item,archive})
  }

  async function save(item,changes) {
    if(busy) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      if(!changes) await api.delete('/categories/'+item._id)
      else if(item._id) await api.patch('/categories/'+item._id,changes)
      else await api.post('/categories',changes)
      if(editor) {
        modal.current.close()
        setEditor(null)
      }
      setNotice(!changes?'Category archived.':item._id?'Category updated.':'Category added.')
      reload(n=>n+1)
    } catch(e) {
      setError(e.response?.status===409?'This category name already exists.':
        e.response?.status===404?'Category no longer exists. Refresh the page.':
        'Unable to save. Check the details and try again.')
    } finally { setBusy(false) }
  }

  function submit(event) {
    event.preventDefault()
    if(editor.archive) return save(editor.item,null)
    const fields = new FormData(event.currentTarget)
    const name = fields.get('name').trim()
    if(!name) return setError('Enter a category name.')
    save(editor.item,{name,order:Number(fields.get('order')),visible:fields.has('visible')})
  }

  return <main className="wrap py-9">
    <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
      <div><div className="eyebrow">Medical store</div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Categories</h1>
      </div>
      <button className="primary" disabled={!items || busy} onClick={()=>open(blank)}><Plus size={18}/>Add category</button>
    </div>
    <section className="panel">
      {notice && <p role="status" className="mb-4 text-emerald-200">{notice}</p>}
      {!editor && error && <p role="alert" className="text-rose-200 mb-3">{error} <button className="underline" onClick={()=>reload(n=>n+1)}>Reload</button></p>}
      {!items ? !error && <p role="status">Loading categories...</p> : !items.length ?
        <div className="py-10 text-center"><Tags className="mx-auto mb-3 text-emerald-300"/>No categories yet.</div> :
        <ul className="divide-y divide-white/10">
          {items.map(item=><li key={item._id} className="flex flex-wrap items-center gap-4 py-4">
            <div className="min-w-0 flex-1 basis-48">
              <strong className="break-words">{item.name}</strong>
              <p className="mt-1 text-sm text-slate-300">Order {item.order} &middot; <span className={item.visible?'text-emerald-300':''}>{item.visible?'Visible':'Hidden'}</span></p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className={action} disabled={busy} onClick={()=>save(item,{visible:!item.visible})}>
                {item.visible?<><EyeOff size={16}/>Hide</>:<><Eye size={16}/>Show</>}
              </button>
              <button className={action} disabled={busy} onClick={()=>open(item)}><Pencil size={16}/>Edit</button>
              <button className={action+' text-rose-200'} disabled={busy} onClick={()=>open(item,true)}><Archive size={16}/>Archive</button>
            </div>
          </li>)}
        </ul>}
    </section>
    <dialog ref={modal} aria-labelledby="category-title" className="m-auto w-[92%] max-w-md rounded-2xl border border-white/15 bg-[#123247] p-6 text-white backdrop:bg-slate-950/75"
      onCancel={event=>{if(busy) event.preventDefault()}}
      onClose={()=>{setEditor(null);setError('')}}>
      {editor && <form onSubmit={submit} className="space-y-5">
        <h2 id="category-title" className="text-xl font-bold">{editor.archive?'Archive category?':editor.item._id?'Edit category':'Add category'}</h2>
        {editor.archive ? <p className="break-words">Archiving {editor.item.name} hides its medicines from the public catalogue. Medicine records and history will be kept.</p> : <>
          <label className="block">Category name<input className={input} name="name" required maxLength={80} defaultValue={editor.item.name}/></label>
          <label className="block">Display order<input className={input} name="order" type="number" min="0" max="9999" required defaultValue={editor.item.order}/>
            <span className="text-xs font-normal text-slate-300">Lower numbers appear first.</span>
          </label>
          <label className="flex items-center gap-3"><input className="size-5 accent-emerald-500" type="checkbox" name="visible" defaultChecked={editor.item.visible}/>Show in public catalogue</label>
        </>}
        {error && <p role="alert" className="text-rose-200">{error}</p>}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" className={action} disabled={busy} onClick={()=>modal.current.close()}>Cancel</button>
          <button className={editor.archive?'rounded-xl bg-rose-700 px-4 py-3 text-sm font-semibold':'primary'} disabled={busy}>{busy?'Saving...':editor.archive?'Confirm archive':'Save category'}</button>
        </div>
      </form>}
    </dialog>
  </main>
}
