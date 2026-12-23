function parseOrigins(...values) {
  const origins = new Set()
  for (const raw of values) {
    if (!raw) continue
    for (const part of raw.split(',')) {
      const value = part.trim()
      if (!value) continue
      try {
        origins.add(new URL(value).origin)
      } catch {
        console.warn(`Ignoring invalid origin in environment config: ${value}`)
      }
    }
  }
  return origins
}

const allowed = parseOrigins(process.env.FRONTEND_ORIGIN, process.env.ADMIN_ORIGIN)
const allowLocalhost =
  process.env.NODE_ENV !== 'production' ||
  process.env.ALLOW_LOCALHOST_ORIGINS === 'true'

export function isAllowedOrigin(value) {
  if (!value) return false
  try {
    const origin = new URL(value)
    if (allowed.has(origin.origin)) return true
    return allowLocalhost &&
      origin.protocol === 'http:' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)
  } catch {
    return false
  }
}
