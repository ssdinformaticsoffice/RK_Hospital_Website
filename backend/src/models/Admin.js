import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  active: { type: Boolean, default: true },
  sessionId: { type: String, select: false },
}, { timestamps: true })

export default mongoose.model('Admin', schema)
