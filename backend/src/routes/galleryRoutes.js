import { Router } from 'express'
import mongoose from 'mongoose'
import { requireAdmin } from '../middlewares/authMiddleware.js'
import { listGallery, addImage, updateImage, deleteImage } from '../controllers/galleryController.js'

const router = Router()
const types = {
  src: 'string', title: 'string', category: 'string', caption: 'string',
  order: 'number', visible: 'boolean',
}

function validateImage(req, res, next) {
  const body = req.body
  if (!body || typeof body !== 'object' || Array.isArray(body) || !Object.keys(body).length ||
      Object.entries(body).some(([key, value]) => !Object.hasOwn(types, key) || typeof value !== types[key])) {
    return res.status(400).json({ error: 'Invalid gallery fields' })
  }
  next()
}

router.param('imageId', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) return res.status(400).json({ error: 'Invalid image ID' })
  next()
})
router.get('/gallery', listGallery)
router.use('/admin/gallery', requireAdmin)
router.get('/admin/gallery', listGallery)
router.post('/admin/gallery', validateImage, addImage)
router.patch('/admin/gallery/:imageId', validateImage, updateImage)
router.delete('/admin/gallery/:imageId', deleteImage)
router.use((err, req, res, next) => {
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: 'Invalid gallery details', fields: Object.keys(err.errors) })
  }
  next(err)
})
export default router
