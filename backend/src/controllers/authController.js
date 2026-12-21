import { validPassword } from '../validators/authValidator.js'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import Admin from '../models/Admin.js'
import { generateToken, cookieName, cookieOptions, lifetime } from '../utils/generateToken.js'

const dummyHash = bcrypt.hashSync(randomUUID(), 12)

export async function login(req, res) {
  const { email, password } = req.body
  const admin = await Admin.findOne({ email: email.toLowerCase(), active: true }).select('+passwordHash')
  const matches = await bcrypt.compare(password, admin?.passwordHash ?? dummyHash)
  if (!admin || !matches) return res.status(401).json({ error: 'Invalid email or password' })

  const sessionId = randomUUID()
  const token = generateToken(admin.id, sessionId)
  const result = await Admin.updateOne({ _id: admin.id, active: true, passwordHash: admin.passwordHash }, { $set: { sessionId } })
  if (!result.matchedCount) return res.sendStatus(401)
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: lifetime })
  res.json({ admin: { id: admin.id, email: admin.email } })
}

export async function logout(req, res) {
  await Admin.updateOne({ _id: req.admin.id, sessionId: req.sessionId }, { $unset: { sessionId: 1 } })
  res.clearCookie(cookieName, cookieOptions)
  res.sendStatus(204)
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body ?? {}
  if (!validPassword(currentPassword) || !validPassword(newPassword) || currentPassword === newPassword) {
    return res.status(400).json({ error: 'Use a different password of at least 12 characters and at most 72 bytes.' })
  }
  const filter = { _id: req.admin.id, active: true, sessionId: req.sessionId }
  const admin = await Admin.findOne(filter).select('+passwordHash')
  if (!admin) return res.sendStatus(401)
  if (!await bcrypt.compare(currentPassword, admin.passwordHash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' })
  }
  const passwordHash = await bcrypt.hash(newPassword, 12)
  const result = await Admin.updateOne({ ...filter, passwordHash: admin.passwordHash },
    { $set: { passwordHash }, $unset: { sessionId: 1 } })
  if (!result.matchedCount) return res.sendStatus(401)
  res.clearCookie(cookieName, cookieOptions)
  res.sendStatus(204)
}
