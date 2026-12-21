import CatalogueReview from '../src/models/CatalogueReview.js'
import { reviewStatus } from '../src/controllers/reviewController.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import Admin from '../src/models/Admin.js'
import MedicineHistory from '../src/models/MedicineHistory.js'
import Medicine from '../src/models/Medicine.js'
import Enquiry from '../src/models/Enquiry.js'
import { todayInIndia } from '../src/services/medicineService.js'
import { generateToken } from '../src/utils/generateToken.js'

test('dashboard statistics with simulated storage', async t => {
  process.env.JWT_SECRET = randomUUID()
  process.env.ADMIN_ORIGIN = 'http://localhost:5174'
  process.env.FRONTEND_ORIGIN = 'http://localhost:5173'
  const { default: app } = await import('../src/app.js')
  const server = app.listen(0, '127.0.0.1')
  t.after(() => { server.close(); server.closeAllConnections() })
  await once(server, 'listening')
  const url = 'http://127.0.0.1:' + server.address().port + '/api/'
  const user = new Admin({email:'test@example.invalid'})
  const cookie = 'rk_admin=' + generateToken(user.id, randomUUID())
  const endpoint = url + 'admin/dashboard/stats'
  assert.equal((await fetch(endpoint)).status,401)
  t.mock.method(Admin,'findOne',async()=>user)
  const today = todayInIndia()
  const rows = []
  const reviews = []
  t.mock.method(CatalogueReview,'findOne',()=>({sort(){return this},lean:()=>reviews[0]}))
  t.mock.method(CatalogueReview,'find',()=>({sort(){return this},limit(){return this},lean:()=>reviews}))
  t.mock.method(CatalogueReview,'create',async data => {
    const doc = new CatalogueReview(data)
    await doc.validate()
    reviews.unshift(doc)
    return doc
  })
  t.mock.method(Medicine,'exists',async()=>rows.some(row=>!row.archived))
  const reviewUrl = url + 'admin/catalogue-reviews'
  const confirm = (body, auth=true) => fetch(reviewUrl, {
    method:'POST', headers:{'Content-Type':'application/json', ...(auth ? {cookie} : {})},
    body: JSON.stringify(body),
  })
  const checked = {stockChecked:true,pricesChecked:true}
  assert.equal((await confirm(checked,false)).status,401)
  assert.equal((await fetch(reviewUrl)).status,401)
  assert.equal((await confirm(checked)).status,409)
  const groups = []
  const updates = []
  t.mock.method(Medicine,'countDocuments',async q => rows.filter(row => {
    if (row.archived !== q.archived) return false
    if (q.expiryDate?.$gte && row.expiryDate < q.expiryDate.$gte) return false
    if (q.expiryDate?.$lt && row.expiryDate >= q.expiryDate.$lt) return false
    if (q.stock === undefined) return true
    if (q.stock === 0) return row.stock === 0
    return row.stock > q.stock.$gt && row.stock <= q.stock.$lte
  }).length)
  t.mock.method(Enquiry,'aggregate',async pipeline => {
    assert.equal(pipeline[0].$group._id,'$status')
    return groups
  })
  t.mock.method(MedicineHistory,'find',()=>({
    sort(order){ assert.equal(order.changedAt,-1); return this },
    limit(n){ assert.equal(n,10); return this },
    populate(key){ assert.equal(key,'medicineId'); return this },
    lean(){ return updates },
  }))
  const read = async () => {
    const response = await fetch(endpoint,{headers:{cookie}})
    assert.equal(response.status,200)
    assert.equal(response.headers.get('cache-control'),'no-store')
    return response.json()
  }
  const empty = await read()
  assert.equal(empty.medicines.total,0)
  assert.equal(empty.enquiries.total,0)
  assert.deepEqual(empty.recentUpdates,[])
  for (const stock of [0,1,10,11]) rows.push({stock,archived:false,expiryDate:today})
  rows.push({stock:0,archived:false,expiryDate:'2000-01-01'},
    {stock:1,archived:false,expiryDate:'2000-01-01'},
    {stock:1,archived:true,expiryDate:today})
  groups.push({_id:'new',count:2},{_id:'resolved',count:3})
  updates.push({medicineId:{_id:'123',name:'Example',pack:'10'},field:'stock',oldValue:1,newValue:0})
  const stats = await read()
  assert.deepEqual(stats.medicines,{total:6,lowStockThreshold:10,lowStock:2,outOfStock:1,expired:2})
  assert.deepEqual(stats.enquiries,{new:2,in_progress:0,resolved:3,total:5})
  assert.equal(stats.recentUpdates[0].name,'Example')
  assert.equal(stats.recentUpdates[0].newValue,0)
  assert.equal(stats.weeklyReview.status,'never_reviewed')
  assert.equal((await confirm({stockChecked:true})).status,400)
  assert.equal((await confirm(checked)).status,201)
  assert.equal((await read()).weeklyReview.reviewedBy,user.email)
  const history = await (await fetch(reviewUrl,{headers:{cookie}})).json()
  assert.equal(history.items.length,1)
  assert.equal(history.weeklyReview.daysLeft,7)
})

test('weekly reminders follow Indian calendar days across year end', () => {
  const review = {reviewedAt:new Date('2026-12-25T18:30:00Z')}
  for (const [time,status] of [
    ['2026-12-31T18:29:59Z','current'],
    ['2026-12-31T18:30:00Z','due_tomorrow'],
    ['2027-01-01T18:30:00Z','due_today'],
    ['2027-01-02T18:30:00Z','overdue'],
  ]) {
    const result = reviewStatus(review,Date.parse(time))
    assert.equal(result.dueDate,'2027-01-02')
    assert.equal(result.status,status)
  }
})
