import mongoose from 'mongoose'

const gallerySchema = new mongoose.Schema({
  src: {
    type: String, required: true, trim: true, maxlength: 500,
    match: /^\/(?:[\w-]+\/)*[\w-][\w.-]*\.(?:webp|png|jpe?g|avif)$/i,
  },
  title: { type: String, required: true, trim: true, maxlength: 150 },
  category: {
    type: String, required: true, trim: true, maxlength: 60,
    validate: value => value.toLowerCase() !== 'all',
  },
  caption: { type: String, trim: true, maxlength: 500, default: '' },
  visible: { type: Boolean, default: false },
  order: { type: Number, min: 0, max: 9999, validate: Number.isInteger, default: 0 },
}, { timestamps: true, versionKey: false })

export default mongoose.model('Gallery', gallerySchema)
