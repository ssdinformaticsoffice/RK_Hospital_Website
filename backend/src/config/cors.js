const allowed = new Set(
  [process.env.FRONTEND_ORIGIN, process.env.ADMIN_ORIGIN]
    .filter(Boolean)
    .map(value => new URL(value).origin)
)

export const corsOptions = {
  credentials: true,
  origin(origin, callback) {
    if (!origin) return callback(null, false)
    if (allowed.has(origin)) return callback(null, true)
    callback(Object.assign(new Error('Origin not allowed'), { status: 403 }))
  },
}
