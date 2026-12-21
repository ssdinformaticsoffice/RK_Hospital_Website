import { latestReview, reviewStatus } from './reviewController.js'
import Medicine from '../models/Medicine.js'
import MedicineHistory from '../models/MedicineHistory.js'
import Enquiry, { statuses } from '../models/Enquiry.js'
import { todayInIndia } from '../services/medicineService.js'

export async function getDashboardStats(req, res) {
  const today = todayInIndia()
  const lowStockThreshold = 10
  const active = { archived: false }
  const current = { ...active, expiryDate: { $gte: today } }
  const [total, lowStock, outOfStock, expired, counts, updates, review] = await Promise.all([
    Medicine.countDocuments(active),
    Medicine.countDocuments({ ...current, stock: { $gt: 0, $lte: lowStockThreshold } }),
    Medicine.countDocuments({ ...current, stock: 0 }),
    Medicine.countDocuments({ ...active, expiryDate: { $lt: today } }),
    Enquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    MedicineHistory.find({}, 'medicineId field oldValue newValue changedAt adminEmail')
      .sort({ changedAt: -1, _id: -1 }).limit(10)
      .populate('medicineId', 'name pack').lean(),
    latestReview(),
  ])
  const enquiries = Object.fromEntries(statuses.map(status => [status, 0]))
  for (const row of counts) {
    if (statuses.includes(row._id)) enquiries[row._id] = row.count
  }
  enquiries.total = counts.reduce((sum, row) => sum + row.count, 0)
  res.json({
    date: today,
    lastStockOrPriceChangeAt: updates[0]?.changedAt ?? null,
    weeklyReview: total ? reviewStatus(review) : { status: 'empty' },
    medicines: { total, lowStockThreshold, lowStock, outOfStock, expired },
    enquiries,
    recentUpdates: updates.map(({ medicineId, ...entry }) => ({
      ...entry, medicineId: medicineId?._id ?? null,
      name: medicineId?.name ?? null, pack: medicineId?.pack ?? null,
    })),
  })
}

