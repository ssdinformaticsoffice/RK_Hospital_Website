import Enquiry, { statuses } from '../models/Enquiry.js'
import { validEmail } from '../validators/authValidator.js'

export async function createEnquiry(req, res) {
  const { name, phone, email = '', message } = req.body ?? {}
  if (![name, phone, email, message].every(value => typeof value === 'string') ||
      !name.trim() || name.length > 100 || !message.trim() || message.length > 1000 ||
      !/^(?:\+91 ?)?[6-9]\d{9}$/.test(phone.trim()) || (email.trim() && !validEmail(email.trim()))) {
    return res.status(400).json({ error: 'Check your name, mobile number, email and message.' })
  }
  await Enquiry.create({
    name: name.trim(), phone: phone.trim().slice(-10), email: email.trim() || undefined, message: message.trim(),
  })
  res.status(201).json({ success: true })
}

export async function listEnquiries(req, res) {
  const { status, q = '', page = '1' } = req.query
  if ((status !== undefined && !statuses.includes(status)) ||
      typeof page !== 'string' || !/^[1-9]\d{0,5}$/.test(page)) {
    return res.status(400).json({ error: 'Invalid status or page' })
  }
  const filter = status ? { status } : {}
  if (typeof q !== 'string' || q.length > 100) return res.status(400).json({ error: 'Invalid search' })
  const term = q.trim()
  if (term) {
    const literal = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    const digits = term.replace(/[\s()-]/g, '').replace(/^\+91/, '')
    filter.$or = ['name', 'email', 'message'].map(field => ({ [field]: literal }))
    if (/^\d+$/.test(digits)) filter.$or.push({ phone: new RegExp(digits) })
  }
  const limit = 20
  const [items, total] = await Promise.all([
    Enquiry.find(filter).sort({ createdAt: -1, _id: -1 }).skip((Number(page) - 1) * limit).limit(limit).lean(),
    Enquiry.countDocuments(filter),
  ])
  res.json({ items, total, page: Number(page), limit })
}

export async function updateStatus(req, res) {
  const status = req.body?.status
  if (!/^[0-9a-f]{24}$/i.test(req.params.id) || !statuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid enquiry ID or status' })
  }
  const result = await Enquiry.updateOne({ _id: req.params.id }, { $set: { status } }, { runValidators: true })
  if (!result.matchedCount) return res.status(404).json({ error: 'Enquiry not found' })
  res.json({ status })
}

