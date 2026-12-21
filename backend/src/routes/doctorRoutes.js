import { Router } from 'express'
import mongoose from 'mongoose'
import Doctor from '../models/Doctor.js'
import { requireAdmin } from '../middlewares/authMiddleware.js'

const router = Router()
const types = {
  name: 'string', speciality: 'string', qualification: 'string',
  opdTimings: 'string', photo: 'string', visible: 'boolean', order: 'number',
}
function validate(req, res, next) {
  const body = req.body
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      !Object.keys(body).length || Object.entries(body).some(([key, value]) =>
        !Object.hasOwn(types, key) || typeof value !== types[key])) {
    return res.status(400).json({ error: 'Invalid doctor fields' })
  }
  next()
}

const sort = { order: 1, name: 1, _id: 1 }
router.get('/doctors', async (req, res) => {
  const items = await Doctor.find({ visible: true }, 'name speciality qualification photo opdTimings').sort(sort).lean()
  res.json({ items })
})

router.use('/admin/doctors', requireAdmin)
router.get('/admin/doctors', async (req, res) => {
  res.json({ items: await Doctor.find({}).sort(sort).lean() })
})
router.post('/admin/doctors', validate, async (req, res) => {
  res.status(201).json({ doctor: await Doctor.create(req.body) })
})

router.param('doctorId', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) return res.status(400).json({ error: 'Invalid doctor ID' })
  next()
})
router.patch('/admin/doctors/:doctorId', validate, async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(req.params.doctorId, { $set: req.body },
    { returnDocument: 'after', runValidators: true })
  if (!doctor) return res.status(404).json({ error: 'Doctor not found' })
  res.json({ doctor })
})
router.delete('/admin/doctors/:doctorId', async (req, res) => {
  const doctor = await Doctor.findByIdAndDelete(req.params.doctorId)
  if (!doctor) return res.status(404).json({ error: 'Doctor not found' })
  res.sendStatus(204)
})
router.use((err, req, res, next) => {
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: 'Invalid doctor details', fields: Object.keys(err.errors) })
  }
  next(err)
})
export default router
