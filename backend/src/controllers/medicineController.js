import MedicineHistory, { trackedFields } from '../models/MedicineHistory.js'
import Medicine from '../models/Medicine.js'
import Category from '../models/Category.js'
import { catalogue, todayInIndia } from '../services/medicineService.js'

export async function listMedicines(req, res) {
  res.set('Cache-Control', 'no-store').json({ medicines: await catalogue(Boolean(req.admin)) })
}

export async function saveMedicine(req, res) {
  const id = req.params.medicineId
  const result = await Medicine.db.transaction(async session => {
    const item = id ? await Medicine.findOne({ _id: id, archived: false }, null, { session }) : new Medicine()
    if (!item) return { status: 404, error: 'Medicine not found' }
    const before = item.toObject()
    item.set(req.body)
    await item.validate()
    if (item.status === 'published' && item.expiryDate < todayInIndia()) {
      return { status: 400, error: 'Expired medicines cannot be published' }
    }
    if (!await Category.findOne({ _id: item.categoryId, archived: false }, '_id', { session })) {
      return { status: 400, error: 'Select an active category' }
    }

    const changedAt = new Date()
    const entries = trackedFields.filter(field => item[field] !== before[field]).map(field => ({
      medicineId: item._id, adminId: req.admin.id, adminEmail: req.admin.email,
      field, oldValue: before[field] ?? null, newValue: item[field], changedAt,
    }))
    await item.save({ session })
    if (entries.length) await MedicineHistory.insertMany(entries, { session })
    return { id: item.id, status: item.status }
  })
  if (result.error) return res.status(result.status).json({ error: result.error })
  res.status(id ? 200 : 201).json(result)
}

export async function listHistory(req, res) {
  const { field, page = '1', limit = '50' } = req.query
  const validNumber = value => typeof value === 'string' && /^[1-9]\d{0,5}$/.test(value)
  if (!validNumber(page) || !validNumber(limit) || Number(limit) > 100 ||
      (field !== undefined && !trackedFields.includes(field))) {
    return res.status(400).json({ error: 'Invalid history filter or pagination' })
  }
  const filter = { medicineId: req.params.medicineId }
  if (field) filter.field = field
  const rows = await MedicineHistory.find(filter).sort({ changedAt: -1, _id: -1 })
    .skip((Number(page) - 1) * Number(limit)).limit(Number(limit) + 1).lean()
  res.json({ items: rows.slice(0, Number(limit)), page: Number(page), hasMore: rows.length > Number(limit) })
}

export async function deleteMedicine(req, res) {
  const item = await Medicine.findOne({ _id: req.params.medicineId, archived: false })
  if (!item) return res.status(404).json({ error: 'Medicine not found' })
  item.archived = true
  await item.save()
  res.sendStatus(204)
}

