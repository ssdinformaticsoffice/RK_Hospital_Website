import { STATUS_CODES } from 'node:http'

export function notFound(req, res) {
  res.status(404).json({ error: 'Route not found' })
}

export function handleError(error, req, res, next) {
  if (res.headersSent) return next(error)
  const code = error.status ?? error.statusCode
  const status = Number.isInteger(code) && code >= 400 && code < 600 ? code : 500
  if (status >= 500) console.error('API error', status, req.method, error.name)
  const message = error.type === 'entity.parse.failed' ? 'Invalid JSON' : STATUS_CODES[status]
  res.status(status).json({ error: message || 'Request failed' })
}
