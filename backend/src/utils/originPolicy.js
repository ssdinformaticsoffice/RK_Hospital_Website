const allowed = new Set(
  [process.env.FRONTEND_ORIGIN, process.env.ADMIN_ORIGIN]
    .filter(Boolean)
    .map(value => new URL(value).origin)
)

export function isAllowedOrigin(value) {
  if (!value) return false
  try {
    const origin = new URL(value)
    if (allowed.has(origin.origin)) return true
    return process.env.NODE_ENV !== 'production' && origin.protocol === 'http:' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)
  } catch {
    return false
  }
}
