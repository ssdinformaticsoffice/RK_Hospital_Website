import mongoose from 'mongoose'

const fields = {
  name: 'string', manufacturer: 'string', categoryId: 'string', pack: 'string',
  brand: 'string', composition: 'string', description: 'string', image: 'string',
  purchasePrice: 'number', sellingPrice: 'number', mrp: 'number', stock: 'number',
  expiryDate: 'string', status: 'string',
}

export function validateMedicine(req, res, next) {
  const data = req.body
  if (!data || typeof data !== 'object' || Array.isArray(data) || !Object.keys(data).length ||
      Object.entries(data).some(([key,value]) => !Object.hasOwn(fields,key) || typeof value !== fields[key]) ||
      ('categoryId' in data && !mongoose.isObjectIdOrHexString(data.categoryId))) {
    return res.status(400).json({ error: 'Invalid medicine fields' })
  }
  next()
}
