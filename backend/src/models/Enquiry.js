import mongoose from 'mongoose'

export const statuses = ['new', 'in_progress', 'resolved']
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  phone: { type: String, required: true, match: /^[6-9]\d{9}$/ },
  email: { type: String, trim: true, maxlength: 254 },
  message: { type: String, required: true, trim: true, maxlength: 1000 },
  status: { type: String, enum: statuses, default: 'new' },
}, { timestamps: true, versionKey: false })
schema.index({ createdAt: -1, _id: -1 })

export default mongoose.model('Enquiry', schema)
