import WebsiteSettings, { settingFields } from '../models/WebsiteSettings.js'

const key = 'website'


export async function getWebsiteSettings(req, res) {
  const row = await WebsiteSettings.findById(key, 'published publishedAt').lean()
  res.json({ settings: row?.published ?? null, publishedAt: row?.publishedAt ?? null })
}

export async function getAdminWebsiteSettings(req, res) {
  const row = await WebsiteSettings.findById(key).lean()
  res.json({
    draft: row?.draft ?? null,
    published: row?.published ?? null,
    publishedAt: row?.publishedAt ?? null,
  })
}

export async function saveWebsiteSettings(req, res) {
  const { action, settings } = req.body ?? {}
  if (!['draft', 'publish'].includes(action) || Object.keys(req.body).length !== 2 ||
      !settings || typeof settings !== 'object' || Array.isArray(settings) ||
      !['name', 'phone', 'address'].every(key => Object.hasOwn(settings, key)) ||
      !Object.keys(settings).every(field => settingFields.includes(field) && typeof settings[field] === 'string')) {
    return res.status(400).json({ error: 'Expected action and complete settings details', fields: settingFields })
  }
  const updatedBy = req.admin.id
  const update = action === 'publish'
    ? { $set: { published: settings, publishedAt: new Date(), updatedBy }, $unset: { draft: 1 } }
    : { $set: { draft: settings, updatedBy } }
  try {
    await WebsiteSettings.updateOne({ _id: key }, update, { upsert: true, runValidators: true })
    res.json({ success: true, action })
  } catch (error) {
    if (error.name !== 'ValidationError') throw error
    res.status(400).json({ error: 'Invalid settings details', fields: Object.keys(error.errors) })
  }
}

