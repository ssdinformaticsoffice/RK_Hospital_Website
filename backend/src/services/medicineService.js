import Medicine from '../models/Medicine.js'
import Category from '../models/Category.js'

// Expiry dates include the entire printed day in India.
export function todayInIndia() {
  return new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10)
}

export async function catalogue(admin) {
  const categories = await Category.find(admin ? {} : { archived: false, visible: true }, 'name').lean()
  const names = new Map(categories.map(c => [String(c._id), c.name]))
  const filter = admin ? { archived: false } : {
    archived: false, status: 'published', expiryDate: { $gte: todayInIndia() },
    categoryId: { $in: categories.map(c => c._id) },
  }
  const fields = admin ? '-__v -archived' :
    'name manufacturer categoryId pack brand composition description image purchasePrice sellingPrice mrp stock expiryDate status updatedAt'
  const rows = await Medicine.find(filter, fields).sort({ name: 1, _id: 1 }).lean()
  return rows.map(({ _id, ...row }) => ({
    ...row, id: String(_id), category: names.get(String(row.categoryId)) ?? null,
  }))
}
