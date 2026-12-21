import { Router } from 'express'
import mongoose from 'mongoose'
import { requireAdmin } from '../middlewares/authMiddleware.js'
import { validateMedicine } from '../validators/medicineValidator.js'
import { listHistory, listMedicines, saveMedicine, deleteMedicine } from '../controllers/medicineController.js'

const router = Router()
router.param('medicineId', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) return res.status(400).json({ error: 'Invalid medicine ID' })
  next()
})
router.get('/medicines', listMedicines)
router.use('/admin/medicines', requireAdmin)
router.get('/admin/medicines', listMedicines)
router.get('/admin/medicines/:medicineId/history', listHistory)
router.post('/admin/medicines', validateMedicine, saveMedicine)
router.patch('/admin/medicines/:medicineId', validateMedicine, saveMedicine)
router.delete('/admin/medicines/:medicineId', deleteMedicine)
router.use((err, req, res, next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ error: 'Invalid medicine', fields: Object.keys(err.errors) })
  if (err.name === 'VersionError') return res.status(409).json({ error: 'Medicine changed. Reload and try again.' })
  next(err)
})
export default router

