import HospitalContent from '../models/HospitalContent.js'

function publicContent({ _id, published }) {
  if (!published) return null
  if (!['services', 'facilities'].includes(_id)) return published
  return { ...published, items: published.items.filter(item => item.visible !== false) }
}

export async function listContent(req, res) {
  const rows = await HospitalContent.find({ published: { $exists: true } }, 'published').lean()
  res.json(Object.fromEntries(rows.map(row => [row._id, publicContent(row)])))
}

export async function getContent(req, res) {
  const row = await HospitalContent.findById(req.params.section, 'published').lean()
  res.json({ content: row ? publicContent(row) : null })
}

export async function getAdminContent(req, res) {
  const row = await HospitalContent.findById(req.params.section).lean()
  res.json({ draft: row?.draft ?? null, published: row?.published ?? null, publishedAt: row?.publishedAt ?? null })
}

export async function saveContent(req, res) {
  const { action, content } = req.body
  const edit = { updatedBy: req.admin.id }
  const update = action === 'publish'
    ? { $set: { ...edit, published: content, publishedAt: new Date() }, $unset: { draft: 1 } }
    : { $set: { ...edit, draft: content } }
  await HospitalContent.updateOne({ _id: req.params.section }, update, { upsert: true, runValidators: true })
  res.json({ success: true, action })
}
