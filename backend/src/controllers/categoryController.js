import Category from '../models/Category.js'

export async function listCategories(req, res) {
  const filter = req.admin ? { archived: false } : { archived: false, visible: true }
  const fields = req.admin ? 'name visible order' : 'name'
  const items = await Category.find(filter, fields).sort({ order: 1, name: 1 }).lean()
  res.json({ items })
}

export async function createCategory(req, res) {
  const { _id, name, visible, order } = await Category.create(req.categoryData)
  res.status(201).json({ item: { _id, name, visible, order } })
}

export async function updateCategory(req, res) {
  const item = await Category.findOneAndUpdate(
    { _id: req.params.categoryId, archived: false },
    { $set: req.categoryData },
    { runValidators: true, returnDocument: 'after', projection: 'name visible order' }
  )
  if (!item) return res.status(404).json({ error: 'Category not found' })
  res.json({ item })
}

export async function deleteCategory(req, res) {
  // Preserve the ID for medicine references and historical records.
  const result = await Category.updateOne(
    { _id: req.params.categoryId, archived: false },
    { $set: { archived: true, visible: false } }
  )
  if (!result.matchedCount) return res.status(404).json({ error: 'Category not found' })
  res.sendStatus(204)
}
