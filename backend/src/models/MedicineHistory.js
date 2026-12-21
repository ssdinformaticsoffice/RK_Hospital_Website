import mongoose from 'mongoose'

export const trackedFields = ['stock', 'purchasePrice', 'sellingPrice', 'mrp']

const schema = new mongoose.Schema({
  medicineId: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine', required: true },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
  adminEmail: { type: String, required: true },
  field: { type: String, enum: trackedFields, required: true },
  oldValue: { type: Number, default: null },
  newValue: { type: Number, required: true },
  changedAt: { type: Date, required: true },
}, { versionKey: false })

schema.index({ medicineId: 1, changedAt: -1, _id: -1 })
schema.index({ changedAt: -1, _id: -1 })
export default mongoose.model('MedicineHistory', schema)

