import { useEffect, useState } from 'react'
import { api, getJSON } from './services/api'



export function useGallery() {
  const [photos,setPhotos] = useState([])
  const [status,setStatus] = useState('loading')
  const [revision,setRevision] = useState(0)
  useEffect(()=>{
    let request
    async function refresh() {
      request?.abort()
      request = new AbortController()
      const {signal} = request
      try {
        const data = await getJSON('/gallery', signal)
        if(signal.aborted)return
        const base = new URL(api,location.origin)
        setPhotos(data.items.map(item=>({...item,src:new URL(item.src,base).href})))
        setStatus('ready')
      } catch {
        if(!signal.aborted) {
          setStatus('error')
          setPhotos([])
        }
      }
    }
    refresh()
    window.addEventListener('focus',refresh)
    return ()=>{request.abort();window.removeEventListener('focus',refresh)}
  },[revision])
  return {photos,status,retry:()=>{setStatus('loading');setRevision(n=>n+1)}}
}
