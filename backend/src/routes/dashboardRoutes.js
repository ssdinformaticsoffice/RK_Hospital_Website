import { confirmReview, listReviews } from '../controllers/reviewController.js'
import { Router } from 'express'
import { requireAdmin } from '../middlewares/authMiddleware.js'
import { getDashboardStats } from '../controllers/dashboardController.js'

const router = Router()
router.get('/admin/dashboard/stats', requireAdmin, getDashboardStats)
router.get('/admin/catalogue-reviews', requireAdmin, listReviews)
router.post('/admin/catalogue-reviews', requireAdmin, confirmReview)
export default router

