import { Router } from 'express'
import { requireAdmin } from '../middlewares/authMiddleware.js'
import { getPharmacy, getAdminPharmacy, savePharmacy } from '../controllers/pharmacyController.js'

const router = Router()
router.get('/pharmacy', getPharmacy)
router.get('/admin/pharmacy', requireAdmin, getAdminPharmacy)
router.put('/admin/pharmacy', requireAdmin, savePharmacy)
export default router
