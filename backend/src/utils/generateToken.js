import jwt from 'jsonwebtoken'

const defaultTtl = 8 * 60 * 60

function expiresIn() {
  const value = process.env.JWT_EXPIRES_IN?.trim()
  if (!value) return defaultTtl
  return /^\d+$/.test(value) ? Number(value) : value
}

function tokenOptions() {
  return {
    issuer: process.env.JWT_ISSUER?.trim() || 'rk-hospital',
    audience: process.env.JWT_AUDIENCE?.trim() || 'rk-admin',
  }
}

function secret() {
  const value = process.env.JWT_SECRET
  if (!value || value.length < 32) throw new Error('JWT_SECRET is missing or too short')
  return value
}

export function generateToken(id, sessionId) {
  return jwt.sign({}, secret(), {
    ...tokenOptions(), algorithm: 'HS256', subject: String(id), jwtid: sessionId, expiresIn: expiresIn(),
  })
}

export function verifyToken(token) {
  return jwt.verify(token, secret(), { ...tokenOptions(), algorithms: ['HS256'] })
}
