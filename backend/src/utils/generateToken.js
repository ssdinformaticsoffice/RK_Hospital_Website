import jwt from 'jsonwebtoken'

const ttl = 8 * 60 * 60
const options = { issuer: 'rk-hospital', audience: 'rk-admin' }
export const cookieName = 'rk_admin'
export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/api/admin',
}
export const lifetime = ttl * 1000

function secret() {
  const value = process.env.JWT_SECRET
  if (!value || value.length < 32) throw new Error('JWT_SECRET is missing or too short')
  return value
}

export function generateToken(id, sessionId) {
  return jwt.sign({}, secret(), {
    ...options, algorithm: 'HS256', subject: String(id), jwtid: sessionId, expiresIn: ttl,
  })
}

export function verifyToken(token) {
  return jwt.verify(token, secret(), { ...options, algorithms: ['HS256'] })
}
