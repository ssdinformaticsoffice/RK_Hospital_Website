import CatalogueReview from '../models/CatalogueReview.js'
import Medicine from '../models/Medicine.js'

const day = 86400000
const dateInIndia = time => new Date(time + 330 * 60000).toISOString().slice(0, 10)

export function reviewStatus(review, now = Date.now()) {
  if (!review) return { status: 'never_reviewed', lastReviewedAt: null, dueDate: null, daysLeft: null }
  const lastReviewedAt = review.reviewedAt
  const due = Date.parse(dateInIndia(lastReviewedAt.getTime())) + 7 * day
  const daysLeft = (due - Date.parse(dateInIndia(now))) / day
  const status = daysLeft < 0 ? 'overdue' : daysLeft === 0 ? 'due_today' : daysLeft === 1 ? 'due_tomorrow' : 'current'
  return { status, lastReviewedAt, dueDate: new Date(due).toISOString().slice(0, 10),
    daysLeft, reviewedBy: review.adminEmail }
}

export function latestReview() {
  return CatalogueReview.findOne().sort({ reviewedAt: -1, _id: -1 }).lean()
}

export async function confirmReview(req, res) {
  if (req.body?.stockChecked !== true || req.body?.pricesChecked !== true) {
    return res.status(400).json({ error: 'Confirm stock and prices for the full catalogue' })
  }
  if (!await Medicine.exists({ archived: false })) {
    return res.status(409).json({ error: 'No active medicines to review' })
  }
  const review = await CatalogueReview.create({ adminId: req.admin.id, adminEmail: req.admin.email })
  res.status(201).json(reviewStatus(review))
}

export async function listReviews(req, res) {
  const items = await CatalogueReview.find().sort({ reviewedAt: -1, _id: -1 }).limit(52).lean()
  const active = await Medicine.exists({ archived: false })
  res.json({ items, weeklyReview: active ? reviewStatus(items[0]) : { status: 'empty' } })
}

