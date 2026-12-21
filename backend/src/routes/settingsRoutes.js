import { Router } from 'express'
import { requireAdmin } from '../middlewares/authMiddleware.js'
import { getWebsiteSettings, getAdminWebsiteSettings, saveWebsiteSettings } from '../controllers/settingsController.js'

const router = Router()
router.get('/settings', getWebsiteSettings)
router.get('/admin/settings', requireAdmin, getAdminWebsiteSettings)
router.put('/admin/settings', requireAdmin, saveWebsiteSettings)
export default router

