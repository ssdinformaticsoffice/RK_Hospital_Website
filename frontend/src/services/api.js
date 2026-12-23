export const api = (import.meta.env.VITE_API_URL?.trim() || '/api').replace(/\/+$/, '')

export async function getJSON(path, signal, timeout = 15000) {
  const controller = new AbortController()
  const abort = () => controller.abort()
  if (signal.aborted) abort()
  signal.addEventListener('abort', abort, { once: true })
  const timer = setTimeout(abort, timeout)
  try {
    const response = await fetch(api + path, { signal: controller.signal })
    if (!response.ok) throw new Error('Request failed: ' + response.status)
    return await response.json()
  } finally {
    clearTimeout(timer)
    signal.removeEventListener('abort', abort)
  }
}
