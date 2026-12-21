import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  _id: { type: String, enum: ['home', 'about', 'services', 'facilities'] },
  draft: mongoose.Schema.Types.Mixed,
  published: mongoose.Schema.Types.Mixed,
  publishedAt: Date,
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
}, { timestamps: true })

export default mongoose.model('HospitalContent', schema)
