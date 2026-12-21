import Pharmacy from '../models/Pharmacy.js'

const key = 'medical-store'
const fields = ['licence', 'pharmacist', 'premises', 'workingHours']

export async function getPharmacy(req, res) {
  const row = await Pharmacy.findById(key, 'published publishedAt').lean()
  res.json({ pharmacy: row?.published ?? null, publishedAt: row?.publishedAt ?? null })
}

export async function getAdminPharmacy(req, res) {
  const row = await Pharmacy.findById(key).lean()
  res.json({
    draft: row?.draft ?? null,
    published: row?.published ?? null,
    publishedAt: row?.publishedAt ?? null,
  })
}

export async function savePharmacy(req, res) {
  const { action, pharmacy } = req.body ?? {}
  if (!['draft', 'publish'].includes(action) || Object.keys(req.body).length !== 2 ||
      !pharmacy || typeof pharmacy !== 'object' || Array.isArray(pharmacy) ||
      Object.keys(pharmacy).length !== fields.length ||
      !fields.every(field => typeof pharmacy[field] === 'string')) {
    return res.status(400).json({ error: 'Expected action and complete pharmacy details', fields })
  }
  const updatedBy = req.admin.id
  const update = action === 'publish'
    ? { $set: { published: pharmacy, publishedAt: new Date(), updatedBy }, $unset: { draft: 1 } }
    : { $set: { draft: pharmacy, updatedBy } }
  try {
    await Pharmacy.updateOne({ _id: key }, update, { upsert: true, runValidators: true })
    res.json({ success: true, action })
  } catch (error) {
    if (error.name !== 'ValidationError') throw error
    res.status(400).json({ error: 'Invalid pharmacy details', fields: Object.keys(error.errors) })
  }
}
