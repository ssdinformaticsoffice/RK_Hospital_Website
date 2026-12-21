import mongoose from 'mongoose'

const details = new mongoose.Schema({
  licence: { type: String, required: true, trim: true, maxlength: 160 },
  pharmacist: { type: String, required: true, trim: true, maxlength: 150 },
  premises: { type: String, required: true, trim: true, maxlength: 500 },
  workingHours: { type: String, required: true, trim: true, maxlength: 300 },
}, { _id: false })

const schema = new mongoose.Schema({
  _id: String,
  draft: details,
  published: details,
  publishedAt: Date,
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
}, { timestamps: true })

export default mongoose.model('Pharmacy', schema)
