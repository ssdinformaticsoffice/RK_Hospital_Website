import { api, getJSON } from './api'


const updated = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata',
})

export async function getCatalogue(signal) {
  const data = await getJSON('/medicines', signal)
  if (!Array.isArray(data?.medicines)) throw new Error('Invalid catalogue')
  const base = new URL(api, window.location.origin)
  let latest = 0
  const medicines = data.medicines.filter(item=>item.status==='published').map(item => {
    const time = Date.parse(item.updatedAt)
    if (time > latest) latest = time
    return { ...item, image: item.image ? new URL(item.image, base).href : '' }
  })
  return { medicines, updatedAt: latest ? updated.format(latest) + ' IST' : null }
}

export async function getPharmacy(signal) {
  const data = await getJSON('/pharmacy', signal)
  if (!data || !Object.hasOwn(data, 'pharmacy')) throw new Error('Invalid pharmacy response')
  return data.pharmacy || {}
}
export function filterMedicines(records, query, category) {
  const term = query.trim().toLowerCase()
  return records.filter(item =>
    item.status === 'published' &&
    (!category || item.category === category) &&
    [item.name, item.brand, item.composition].some(value => value?.toLowerCase().includes(term))
  )
}

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
export function price(value) {
  return Number.isFinite(value) && value >= 0 ? rupees.format(value) : 'Not listed'
}


