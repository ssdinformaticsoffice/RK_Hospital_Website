import mongoose from 'mongoose'

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  speciality: { type: String, required: true, trim: true, maxlength: 120 },
  qualification: { type: String, trim: true, maxlength: 200, default: '' },
  opdTimings: { type: String, trim: true, maxlength: 500, default: '' },
  photo: {
    type: String, default: '', maxlength: 500,
    match: /^\/(?!\/)[^\s\\\x00-\x1f]+$/ ,
  },
  visible: { type: Boolean, default: false },
  order: { type: Number, min: 0, max: 9999, default: 0, validate: Number.isInteger },
}, { timestamps: true, versionKey: false })

export default mongoose.model('Doctor', doctorSchema)
