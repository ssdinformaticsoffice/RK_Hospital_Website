import { useState, useEffect } from 'react'
import { api } from '../services/api'
import { useResource, timestamp } from './medical/useResource'

const fields = [
  ['name','Hospital name',150], ['phone','Phone',13,'tel'],
  ['whatsapp','WhatsApp',13,'tel'], ['email','Email',254,'email'],
  ['address','Address',500], ['mapUrl','Google Maps link',1500,'url'],
  ['facebook','Facebook',1500,'url'], ['instagram','Instagram',1500,'url'],
  ['youtube','YouTube',1500,'url'], ['linkedin','LinkedIn',1500,'url'],
]
const required = ['name','phone','address']
const logoUrl = src => new URL(src,new URL(api.defaults.baseURL,location.origin)).href

function SettingsForm({initial,saved}) {
  const [logo,setLogo] = useState(initial.logo || '')
  const [file,setFile] = useState(null)
  const [preview,setPreview] = useState('')
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  useEffect(()=>{
    if(!file){setPreview('');return}
    const url=URL.createObjectURL(file)
    setPreview(url)
    return ()=>URL.revokeObjectURL(url)
  },[file])
  async function submit(event) {
    event.preventDefault()
    if(busy)return
    const form=event.currentTarget
    const action=event.nativeEvent.submitter?.value==='publish'?'publish':'draft'
    const settings=Object.fromEntries(Array.from(new FormData(form),([key,value])=>[key,value.trim()]))
    if(required.some(key=>!settings[key])) return setError('Fill in all required fields.')
    for(const key of ['phone','whatsapp']){
      settings[key]=settings[key].replace(/[\s()-]/g,'')
      if(settings[key] && !/^(?:\+91)?[6-9]\d{9}$/.test(settings[key]))return setError('Enter a 10-digit mobile number with optional +91.')
    }
    if(file && file.size>5242880)return setError('Choose a logo up to 5 MB.')
    setBusy(true)
    setError('')
    try {
      settings.logo=logo
      if(file){
        const body=new FormData()
        body.append('image',file)
        const {src}=await api.post('/uploads/hospital',body)
        settings.logo=src
        setLogo(src)
        setFile(null)
        form.querySelector('[type=file]').value=''
      }
      await api.put('/settings',{action,settings})
      saved(action)
    } catch(e) {
      const details=e.response?.data
      setError(details?.fields?.length ? 'Check these fields: '+details.fields.join(', ') :
        details?.error || 'Unable to save settings. Please retry.')
    } finally {setBusy(false)}
  }
  return <form onSubmit={submit} className="panel min-w-0">
    <fieldset disabled={busy} className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2 flex items-center gap-4 flex-wrap">
        {(preview||logo) && <img className="size-20 rounded-xl bg-white p-1 object-contain" alt="Logo preview" src={preview||logoUrl(logo)}/>}
        <label className="min-w-0 flex-1 basis-52">Logo (JPG, PNG or WebP up to 5 MB)
          <input className="med-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setFile(e.target.files[0]||null)}/>
        </label>
        {(preview||logo) && <button type="button" className="text-rose-200 text-sm" onClick={e=>{setLogo('');setFile(null);e.currentTarget.form.querySelector('[type=file]').value=''}}>Remove logo</button>}
      </div>
      {fields.map(([key,label,max,type])=><label key={key} className={['name','address'].includes(key)?'sm:col-span-2':''}>
        {label}{required.includes(key)?' *':''}
        <input className="med-input" name={key} type={type||'text'} required={required.includes(key)} maxLength={type==='tel'?20:max}
          defaultValue={initial[key]} placeholder={type==='url'?'https://':key==='whatsapp'?'Defaults to phone number':''}/>
      </label>)}
      <p className="text-sm text-slate-300 sm:col-span-2">Leave Google Maps blank to search by hospital name and address. Only published settings appear on the website.</p>
      {error && <p role="alert" className="text-rose-200 sm:col-span-2">{error}</p>}
      <div className="sm:col-span-2 flex flex-wrap gap-3">
        <button value="draft" className="border border-white/20 rounded-xl px-4 py-3 text-sm">Save draft</button>
        <button value="publish" className="primary">Publish settings</button>
      </div>
    </fieldset>
  </form>
}

export default function Settings(){
  const {data,loading,refresh}=useResource('/settings')
  const [message,setMessage]=useState('')
  function saved(action){
    setMessage(action==='publish'?'Website settings published.':'Draft saved. Published settings are unchanged.')
    refresh()
  }
  return <main className="wrap py-9">
    <div className="eyebrow">Hospital</div>
    <h1 className="mt-1 mb-6 text-3xl font-bold">Website settings</h1>
    {message && <p role="status" className="text-emerald-200 mb-4">{message}</p>}
    {!data?loading:<div className="grid items-start gap-5 xl:grid-cols-[2fr_1fr]">
      <SettingsForm initial={data.draft||data.published||{name:'RK Hospital & Medical Centre',phone:'9170426075',address:'Jalalpur Road, Sadarpur, Akbarpur, Ambedkar Nagar, Uttar Pradesh'}} saved={saved}/>
      <aside className="panel min-w-0"><h2>Published settings</h2>
        {data.published?<><p className="text-sm text-emerald-200">{timestamp(data.publishedAt)}</p>
          {data.published.logo && <img src={logoUrl(data.published.logo)} alt="Published logo" className="size-16 rounded-lg bg-white object-contain mt-4"/>}
          <dl>{fields.map(([key,label])=>data.published[key] && <div className="mt-4" key={key}>
            <dt className="text-sm text-slate-300">{label}</dt><dd className="break-words">{data.published[key]}</dd>
          </div>)}</dl></>:<p>Website defaults are in use.</p>}
      </aside>
    </div>}
  </main>
}
