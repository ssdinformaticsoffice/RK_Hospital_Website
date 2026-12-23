import { useState } from 'react'
import { ArrowDown, ArrowUp, Plus } from 'lucide-react'
import { api } from '../services/api'
import { useResource, timestamp } from './medical/useResource'
import defaults from './sectionDefaults.json'
import { notify } from '../services/notifications'

function Editor({section,data,refresh}) {
  const service=section.path==='services'
  const initial=data.draft ?? data.published ?? defaults[section.path]
  const [items,setItems]=useState(()=>initial.items.map((item,id)=>({
    ...item,id,details:item.details?.join('\n') || '',visible:item.visible!==false,
  })))
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const label=service?'service':'facility'
  const title=service?'name':'title'
  const summary=service?'summary':'description'

  function update(id,patch) {
    setItems(old=>old.map(item=>item.id===id?{...item,...patch}:item))
  }
  function move(i,step) {
    const copy=[...items]
    copy.splice(i+step,0,...copy.splice(i,1))
    setItems(copy)
  }
  async function save(event) {
    event.preventDefault()
    if(busy)return
    const action=event.nativeEvent.submitter?.value==='publish'?'publish':'draft'
    const form=new FormData(event.currentTarget)
    const content={items:[]}
    for(const key of ['title','description']){
      const value=form.get(key).trim()
      if(value)content[key]=value
    }
    setBusy(true)
    setError('')
    try {
      for(const {id,file,details,...item} of items){
        item[title]=item[title].trim()
        item[summary]=item[summary].trim()
        if(!item[title] || !item[summary])throw Error('Enter a title and description for every card.')
        if(service){
          item.details=details.split('\n').map(s=>s.trim()).filter(Boolean)
          if(item.details.length>50 || item.details.some(s=>s.length>500))throw Error('Use up to 50 lines of details, each under 501 characters.')
        }
        if(file){
          if(file.size>5242880)throw Error('Choose an image up to 5 MB.')
          const body=new FormData()
          body.append('image',file)
          const result=await api.post('/uploads/hospital',body)
          item.image=result.src
          update(id,{image:result.src,file:null})
        }
        content.items.push(item)
      }
      await api.put('/content/'+section.path,{action,content})
      notify.success(action==='publish'?'Changes published.':'Draft saved.')
      refresh(action)
    } catch(e) {
      const message=e.response?.data?.error || e.message
      setError(message)
      notify.error(message)
      setBusy(false)
    }
  }

  return <form onSubmit={save}>
    <fieldset disabled={busy} className="space-y-4">
      <div className="panel grid gap-4 md:grid-cols-2">
        <label>Section heading<input className="med-input" name="title" maxLength={150} placeholder="Use default heading" defaultValue={initial.title}/></label>
        <label>Introduction<textarea className="med-input" name="description" maxLength={3000} placeholder="Use default introduction" defaultValue={initial.description}/></label>
      </div>
      {items.map((item,i)=><section key={item.id} className="panel">
        <div className="flex items-center flex-wrap gap-3 mb-4">
          <strong className="mr-auto">{section.label} / {i+1}</strong>
          <button type="button" aria-label="Move up" disabled={!i} onClick={()=>move(i,-1)}><ArrowUp size={18}/></button>
          <button type="button" aria-label="Move down" disabled={i===items.length-1} onClick={()=>move(i,1)}><ArrowDown size={18}/></button>
          <button className="text-sm text-rose-200" type="button" onClick={()=>{if(window.confirm('Remove this card from the editor?'))setItems(items.filter(x=>x.id!==item.id))}}>Remove</button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label>Title<input className="med-input" required maxLength={150} value={item[title]||''} onChange={e=>update(item.id,{[title]:e.target.value})}/></label>
          <label>{service?'Summary':'Description'}<textarea className="med-input" required maxLength={3000} value={item[summary]||''} onChange={e=>update(item.id,{[summary]:e.target.value})}/></label>
          {service?<><label>Learn more (one paragraph per line)<textarea className="med-input" rows={4} value={item.details} onChange={e=>update(item.id,{details:e.target.value})}/></label>
            <label className="min-w-0">Image (JPG, PNG or WebP up to 5 MB)
              {item.image && <span className="block text-xs mt-1 text-slate-300">{item.image.startsWith('/builtins/')?'Default: '+item.image.split('/').pop():'Uploaded image'}</span>}
              <input className="med-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>update(item.id,{file:e.target.files[0]})}/>
            </label></>:<label>Icon<select className="med-input" value={item.icon||'HeartHandshake'} onChange={e=>update(item.id,{icon:e.target.value})}>
              <option value="HeartHandshake">Patient care</option><option value="Ambulance">Ambulance</option><option value="Microscope">Diagnostics</option>
            </select></label>}
          <label className="flex gap-3 items-center"><input className="size-5 accent-emerald-500" type="checkbox" checked={item.visible} onChange={e=>update(item.id,{visible:e.target.checked})}/>Visible when published</label>
        </div>
      </section>)}
      <button type="button" disabled={items.length>=50} className="inline-flex gap-2 items-center text-emerald-200" onClick={()=>setItems([...items,{id:Date.now(),visible:true,details:'',[title]:'',[summary]:''}])}><Plus size={18}/>Add {label}</button>
      <div className="sticky bottom-0 bg-[#091f2e] border-t border-white/15 py-4">
        {error && <p role="alert" className="text-rose-200 mb-3">{error}</p>}
        <div className="flex gap-4 flex-wrap items-center">
          <span className="text-sm mr-auto">{items.filter(item=>item.visible).length} visible cards</span>
          <button value="draft">Save draft</button>
          <button value="publish" className="primary">{busy?'Saving...':'Publish changes'}</button>
        </div>
      </div>
    </fieldset>
  </form>
}

export default function SectionEditor({section}) {
  const {data,refresh,loading}=useResource('/content/'+section.path)
  return <main className="wrap py-9">
    <div className="eyebrow">Hospital</div>
    <h1 className="mt-1 mb-4 text-3xl font-bold">{section.label}</h1>
    {!data?loading:<>
      <p className="mb-5 text-sm text-emerald-200" role="status">{data.draft?'Saved draft loaded. ':''}{data.publishedAt?'Last published '+timestamp(data.publishedAt):'Default website content is live.'}</p>
      <Editor section={section} data={data} refresh={refresh}/>
    </>}
  </main>
}
