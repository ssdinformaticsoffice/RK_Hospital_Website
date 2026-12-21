import mongoose from 'mongoose'

const requiredText = maxlength => ({ type: String, required: true, trim: true, maxlength })
const price = {
  type: Number, required: true, min: 0, max: 99999999,
  validate: value => Number(value.toFixed(2)) === value,
}
const schema = new mongoose.Schema({
  name: requiredText(160),
  categoryId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Category' },
  pack: requiredText(100),
  manufacturer: requiredText(200),
  brand: { type: String, trim: true, maxlength: 150 },
  composition: { type: String, trim: true, maxlength: 500 },
  description: { type: String, trim: true, maxlength: 1500 },
  image: { type: String, match: /^\/uploads\/medicines\/[a-f0-9-]{36}\.webp$/ },
  purchasePrice: price,
  sellingPrice: price,
  mrp: price,
  stock: { type: Number, min: 0, required: true, validate: Number.isSafeInteger },
  expiryDate: {
    ...requiredText(10),
    validate(value) {
      const date = new Date(value)
      return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    },
  },
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  archived: { type: Boolean, default: false },
}, { timestamps: true, optimisticConcurrency: true })

schema.pre('validate', function () {
  if (this.sellingPrice > this.mrp) this.invalidate('sellingPrice', 'Selling price exceeds MRP')
})
schema.index({ archived: 1, status: 1, categoryId: 1, expiryDate: 1 })
export default mongoose.model('Medicine', schema)
