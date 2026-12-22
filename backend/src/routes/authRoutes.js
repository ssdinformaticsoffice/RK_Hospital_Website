import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { login, logout, changePassword } from '../controllers/authController.js'
import { requireAdmin } from '../middlewares/authMiddleware.js'
import { validateLogin } from '../validators/authValidator.js'
import { isAllowedOrigin } from '../utils/originPolicy.js'

const router = Router()
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 5, skipSuccessfulRequests: true,
  standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: 'Too many failed attempts. Try again later.' },
})

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  const origin = req.get('Origin')
  if (origin && !isAllowedOrigin(origin)) {
    return res.status(403).json({ error: 'Admin origin required' })
  }
  next()
})
router.post('/login', loginLimit, validateLogin, login)
router.get('/me', requireAdmin, (req, res) => res.json({ admin: { ...req.admin, expiresAt: req.sessionExpiresAt } }))
router.post('/logout', requireAdmin, logout)

router.post('/change-password', requireAdmin, rateLimit({
  windowMs: 15 * 60 * 1000, limit: 5, skipSuccessfulRequests: true,
  keyGenerator: req => req.admin.id,
  standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: 'Too many attempts. Try again in 15 minutes.' },
}), changePassword)
export default router

