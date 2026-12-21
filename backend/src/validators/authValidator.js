import { body, validationResult } from 'express-validator'

export const validPassword = value => typeof value === 'string' &&
  value.length >= 12 && Buffer.byteLength(value) <= 72 && !!value.trim()

export const validEmail = value => typeof value === 'string' &&
  value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

export const validateLogin = [
  body('email').isString().bail().trim().custom(validEmail),
  body('password').custom(validPassword),
  (req, res, next) => {
    if (!validationResult(req).isEmpty()) return res.status(400).json({ error: 'Invalid email or password' })
    next()
  },
]
