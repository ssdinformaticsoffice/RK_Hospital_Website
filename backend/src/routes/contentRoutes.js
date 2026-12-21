import { Router } from 'express'
import { requireAdmin } from '../middlewares/authMiddleware.js'
import { sections, validateContent } from '../validators/contentValidator.js'
import { listContent, getContent, getAdminContent, saveContent } from '../controllers/contentController.js'

const router = Router()
router.param('section', (req, res, next, section) => {
  if (!Object.hasOwn(sections, section)) return res.status(404).json({ error: 'Unknown section' })
  next()
})
router.get('/content', listContent)
router.get('/content/:section', getContent)
router.get('/admin/content/:section', requireAdmin, getAdminContent)
router.put('/admin/content/:section', requireAdmin, validateContent, saveContent)
export default router
