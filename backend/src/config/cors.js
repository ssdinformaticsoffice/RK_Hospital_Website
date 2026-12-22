import { isAllowedOrigin } from '../utils/originPolicy.js'

export const corsOptions = {
  credentials: false,
  origin(origin, callback) {
    if (!origin) return callback(null, false)
    if (isAllowedOrigin(origin)) return callback(null, true)
    callback(Object.assign(new Error('Origin not allowed'), { status: 403 }))
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}
