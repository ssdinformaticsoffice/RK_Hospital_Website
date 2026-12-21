import mongoose from 'mongoose'

const phone = /^(?:\+91)?[6-9]\d{9}$/
function link(hosts, maps = false) {
  return {
    type: String, trim: true, maxlength: 1500,
    validate(value) {
      if (!value) return true
      try {
        const url = new URL(value)
        if (url.protocol !== 'https:' || url.username || url.password || url.port ||
            !hosts.includes(url.hostname)) return false
        return !maps || !/^(www\.)?google\.(com|co\.in)$/.test(url.hostname) ||
          /^\/maps(?:\/|$)/.test(url.pathname)
      } catch {
        return false
      }
    },
  }
}

const details = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 150 },
  address: { type: String, required: true, trim: true, maxlength: 500 },
  phone: { type: String, required: true, trim: true, match: phone },
  whatsapp: { type: String, trim: true, match: phone },
  email: { type: String, trim: true, maxlength: 254, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  logo: { type: String, match: /^\/uploads\/hospital\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.webp$/ },
  mapUrl: link(['google.com','www.google.com','google.co.in','www.google.co.in','maps.google.com','maps.app.goo.gl'], true),
  facebook: link(['facebook.com','www.facebook.com','m.facebook.com']),
  instagram: link(['instagram.com','www.instagram.com']),
  youtube: link(['youtube.com','www.youtube.com','youtu.be']),
  linkedin: link(['linkedin.com','www.linkedin.com']),
}, { _id: false })

export const settingFields = Object.keys(details.paths)
const schema = new mongoose.Schema({
  _id: String,
  draft: details,
  published: details,
  publishedAt: Date,
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
}, { timestamps: true })
export default mongoose.model('WebsiteSettings', schema)
