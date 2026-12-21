import Admin from '../models/Admin.js'
import { cookieName, verifyToken } from '../utils/generateToken.js'

export async function requireAdmin(req, res, next) {
  const deny = () => res.status(401).json({ error: 'Please sign in' })
  const token = req.cookies?.[cookieName]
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

