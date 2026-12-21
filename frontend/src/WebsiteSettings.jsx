import { updateMetadata } from './seo.js'
import { createContext, useContext, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { api, getJSON } from './services/api'



function normalize(settings) {
  const name = settings?.name || 'RK Hospital & Medical Centre'
  const address = settings?.address || 'Jalalpur Road, Sadarpur, Akbarpur, Ambedkar Nagar, Uttar Pradesh'
  const phone = (settings?.phone || '9170426075').replace(/^\+91/,'')
  const whatsapp = (settings?.whatsapp || phone).replace(/^\+91/,'')
  const mapUrl = settings?.mapUrl || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name+', '+address)
  const logo = settings?.logo ? new URL(settings.logo,new URL(api,location.origin)).href : ''
  const shortName = name.replace(/ & Medical Centre$/i,'')
  return { ...settings, name, shortName, address, phone, whatsapp, mapUrl, logo,
    email: settings ? settings.email : import.meta.env.VITE_HOSPITAL_EMAIL?.trim() }
}

const defaults=normalize(null)
const Context=createContext(defaults)
export const useSettings=()=>useContext(Context)

export default function WebsiteSettings({children}) {
  const [settings,setSettings]=useState(defaults)
  const {pathname}=useLocation()
  useEffect(()=>{
    let request
    async function refresh(){
      request?.abort()
      request=new AbortController()
      const {signal}=request
      try {
        const data=await getJSON('/settings',signal,12000)
        if(!signal.aborted && data && Object.hasOwn(data,'settings')) setSettings(normalize(data.settings))
      } catch {
        // Keep the last successful settings during a temporary API outage.
      }
    }
    refresh()
    window.addEventListener('focus',refresh)
    return ()=>{request.abort();window.removeEventListener('focus',refresh)}
  },[])
  useEffect(()=>{
    updateMetadata(pathname,settings)
  },[pathname,settings])
  return <Context.Provider value={settings}>{children}</Context.Provider>
}


