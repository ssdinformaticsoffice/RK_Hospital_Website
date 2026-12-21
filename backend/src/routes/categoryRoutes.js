import { Router } from 'express'
import mongoose from 'mongoose'
import { requireAdmin } from '../middlewares/authMiddleware.js'
import { listCategories, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js'

const router = Router()
function validateCategory(req, res, next) {
  const body = req.body
  const invalid = () => res.status(400).json({ error: 'Invalid category details' })
  if (!body || typeof body !== 'object' || Array.isArray(body) || !Object.keys(body).length ||
      Object.keys(body).some(key => !['name', 'visible', 'order'].includes(key))) return invalid()
  const data = { ...body }
  if (req.method === 'POST' || Object.hasOwn(data, 'name')) {
    if (typeof data.name !== 'string') return invalid()
    data.name = data.name.normalize('NFKC').trim().replace(/\s+/gu, ' ')
    if (!data.name || data.name.length > 80) return invalid()
    data.nameKey = data.name.toLowerCase()
  }
  if ('visible' in data && typeof data.visible !== 'boolean') return invalid()
  if ('order' in data && (!Number.isInteger(data.order) || data.order < 0 || data.order > 9999)) return invalid()
  req.categoryData = data
  next()
}

router.param('categoryId', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) return res.status(400).json({ error: 'Invalid category ID' })
  next()
})
router.get('/categories', listCategories)
router.use('/admin/categories', requireAdmin)
router.get('/admin/categories', listCategories)
router.post('/admin/categories', validateCategory, createCategory)
router.patch('/admin/categories/:categoryId', validateCategory, updateCategory)
router.delete('/admin/categories/:categoryId', deleteCategory)
router.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ error: 'Category already exists' })
  next(err)
})
export default router
