import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  _id: { type: String, required: true },
  data: { type: Buffer, required: true },
  contentType: { type: String, required: true, enum: ['image/webp'] },
}, { versionKey: false })

export default mongoose.model('Media', schema)
