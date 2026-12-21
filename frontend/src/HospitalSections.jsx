import { createContext, useContext, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { api, getJSON } from './services/api'

const Context = createContext({})
export const useSections = () => useContext(Context)
export const assetUrl = path => new URL(path, new URL(api, location.origin)).href

export default function HospitalSections({children}) {
  const [sections,setSections] = useState({})
  const home = useLocation().pathname === '/'
  useEffect(()=>{
    let request
    function refresh(){
      request?.abort()
      request = new AbortController()
      const {signal} = request
      function load(path, select) {
        getJSON(path,signal,12000).then(data=>{
          if(signal.aborted)return
          const next = select(data)
          setSections(prev=>({...prev,...next}))
        }).catch(()=>{
          // Retain the last successful response during transient outages.
        })
      }
      if(home) {
        load('/content', data=>({services:data.services ?? null, facilities:data.facilities ?? null}))
        load('/doctors', data=>({doctors:data}))
      } else {
        load('/content/services', data=>({services:data.content}))
      }
    }
    refresh()
    window.addEventListener('focus',refresh)
    window.addEventListener('online',refresh)
    return ()=>{
      request.abort()
      window.removeEventListener('focus',refresh)
      window.removeEventListener('online',refresh)
    }
  },[home])
  return <Context.Provider value={sections}>{children}</Context.Provider>
}
