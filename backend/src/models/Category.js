import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 80 },
  nameKey: { type: String, required: true, select: false },
  visible: { type: Boolean, default: false },
  order: { type: Number, default: 0, min: 0, max: 9999, validate: Number.isInteger },
  archived: { type: Boolean, default: false },
}, { timestamps: true, versionKey: false })

schema.index({ nameKey: 1 }, { unique: true, partialFilterExpression: { archived: false } })
export default mongoose.model('Category', schema)
