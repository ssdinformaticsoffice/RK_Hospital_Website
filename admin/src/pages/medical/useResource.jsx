import { useEffect, useState } from 'react'
import { api } from '../../services/api'

export const timestamp = value => new Date(value).toLocaleString('en-IN',{
  dateStyle:'medium', timeStyle:'short', timeZone:'Asia/Kolkata',
}) + ' IST'

export function useResource(path) {
  const [data,setData] = useState(null)
  const [error,setError] = useState(false)
  const [revision,setRevision] = useState(0)
  useEffect(()=>{
    const controller = new AbortController()
    api.get(path,{signal:controller.signal})
      .then(result=>{if(!controller.signal.aborted) setData(result)})
      .catch(()=>{if(!controller.signal.aborted) setError(true)})
    return ()=>controller.abort()
  },[path,revision])
  function refresh() {
    setData(null)
    setError(false)
    setRevision(n=>n+1)
  }
  const loading = error ? <p role="alert">Could not load data. <button className="underline" onClick={refresh}>Retry</button></p> :
    <p role="status">Loading...</p>
  return {data,refresh,loading}
}
