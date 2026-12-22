import Admin from '../models/Admin.js'
import { verifyToken } from '../utils/generateToken.js'

export async function requireAdmin(req, res, next) {
  const deny = () => res.status(401).json({ error: 'Please sign in' })
  const authorization = req.get('Authorization') || ''
  const token = /^Bearer\s+\S+$/i.test(authorization) ? authorization.slice(7).trim() : null
  if (!token) return deny()
  let claims
  try {
    claims = verifyToken(token)
  } catch {
    return deny()
  }
  if (!claims.jti || !claims.sub) return deny()
  const admin = await Admin.findOne({ _id: claims.sub, sessionId: claims.jti, active: true })
  if (!admin) return deny()
  req.admin = { id: admin.id, email: admin.email }
  req.sessionExpiresAt = claims.exp * 1000
  req.sessionId = claims.jti
  next()
}

