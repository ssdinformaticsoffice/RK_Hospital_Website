import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
  adminEmail: { type: String, required: true },
  reviewedAt: { type: Date, required: true, default: Date.now },
}, { versionKey: false })

schema.index({ reviewedAt: -1, _id: -1 })
export default mongoose.model('CatalogueReview', schema)
