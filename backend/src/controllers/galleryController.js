import Gallery from '../models/Gallery.js'

export async function listGallery(req, res) {
  const { category } = req.query
  if (category !== undefined && (typeof category !== 'string' || !category.trim() || category.length > 60)) {
    return res.status(400).json({ error: 'Invalid category' })
  }
  const filter = req.admin ? {} : { visible: true }
  if (category && category.trim() !== 'All') filter.category = category.trim()
  const fields = req.admin ? undefined : 'src title category caption'
  const items = await Gallery.find(filter, fields).sort({ order: 1, _id: -1 }).lean()
  res.json({ items })
}

export async function addImage(req, res) {
  res.status(201).json({ item: await Gallery.create(req.body) })
}

export async function updateImage(req, res) {
  const item = await Gallery.findByIdAndUpdate(req.params.imageId, { $set: req.body },
    { runValidators: true, returnDocument: 'after' })
  if (!item) return res.status(404).json({ error: 'Image not found' })
  res.json({ item })
}

export async function deleteImage(req, res) {
  const item = await Gallery.findByIdAndDelete(req.params.imageId)
  if (!item) return res.status(404).json({ error: 'Image not found' })
  res.sendStatus(204)
}
