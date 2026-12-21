import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { createEnquiry, listEnquiries, updateStatus } from '../controllers/enquiryController.js'
import { requireAdmin } from '../middlewares/authMiddleware.js'

const router = Router()
router.post('/enquiries', rateLimit({
  windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: 'Too many enquiries. Try again later.' },
}), createEnquiry)
router.get('/admin/enquiries', requireAdmin, listEnquiries)
router.patch('/admin/enquiries/:id/status', requireAdmin, updateStatus)
export default router
