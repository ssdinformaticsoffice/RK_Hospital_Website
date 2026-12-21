import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import Admin from '../src/models/Admin.js'
import MedicineHistory from '../src/models/MedicineHistory.js'
import Medicine from '../src/models/Medicine.js'
import Category from '../src/models/Category.js'
import { generateToken } from '../src/utils/generateToken.js'

test('medicine management with simulated storage', async t => {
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
  const request = (path, method, data, auth = false) => fetch(url + path, {
    method, headers: { 'Content-Type':'application/json', ...(auth ? {cookie} : {}) },
    body: JSON.stringify(data),
  })
  const path = 'admin/medicines'
  for (const method of ['GET','POST','PATCH','DELETE']) {
    const endpoint = ['PATCH','DELETE'].includes(method) ? path + '/' + user.id : path
    assert.equal((await request(endpoint, method)).status, 401)
  }
  t.mock.method(Admin,'findOne',async()=>user)
  const cat = new Category({ name:'Tablets', visible:true })
  t.mock.method(Category,'findOne',async q => String(q._id) === cat.id && q.archived === false)
  t.mock.method(Category,'find',q => ({ lean: () => q.visible && !cat.visible ? [] : [cat] }))
  let row
  const session = {}
  const history = []
  let failWrite = false
  t.mock.method(Medicine.db, 'transaction', async callback => {
    const original = row
    try { return await callback(session) }
    catch (error) { row = original; throw error }
  })
  t.mock.method(MedicineHistory, 'insertMany', async (entries, options) => {
    assert.equal(options.session, session)
    if (failWrite) throw Object.assign(new Error('Simulated conflict'), { name: 'VersionError' })
    for (const entry of entries) await new MedicineHistory(entry).validate()
    history.unshift(...entries)
  })
  t.mock.method(MedicineHistory, 'find', filter => {
    let records = history.filter(e => String(e.medicineId) === filter.medicineId && (!filter.field || filter.field === e.field))
    return {
      sort(){ return this },
      skip(n){ records = records.slice(n); return this },
      limit(n){ records = records.slice(0,n); return this },
      lean(){ return records },
    }
  })
  t.mock.method(Medicine.prototype,'save',async function (options) { if (!this.archived) assert.equal(options.session, session); row = this.toObject() })
  t.mock.method(Medicine,'findOne',async q => row && q._id === String(row._id) && q.archived === row.archived ? Medicine.hydrate(row) : null)
  t.mock.method(Medicine,'find',q => ({
    sort(){ return this },
    lean: () => !row || row.archived !== q.archived || (q.status &&
      (row.status !== q.status || row.expiryDate < q.expiryDate.$gte ||
      !q.categoryId.$in.map(String).includes(String(row.categoryId)))) ? [] : [row],
  }))
  const data = { name:'Example', pack:'Strip of 10', manufacturer:'Test', categoryId:cat.id,
    purchasePrice:10.5, sellingPrice:12, mrp:15, stock:0, expiryDate:'2099-12-31' }
  const create = changes => request(path,'POST',{...data,...changes},true)
  const list = async () => (await (await request('medicines','GET')).json()).medicines
  for (const bad of [{stock:-1},{stock:1.5},{purchasePrice:1.234},{sellingPrice:16},
    {expiryDate:'2099-02-29'},{categoryId:user.id},{archived:true},{image:'//bad.test'}]) {
    assert.equal((await create(bad)).status,400,JSON.stringify(bad))
  }
  const result = await create({})
  assert.equal(result.status,201)
  const endpoint = path + '/' + (await result.json()).id
  const patch = data => request(endpoint,'PATCH',data,true)
  assert.deepEqual(await list(),[])
  assert.equal((await patch({mrp:11})).status,400)
  assert.equal((await patch({status:'published',expiryDate:'2001-01-01'})).status,400)
  assert.equal((await patch({status:'published'})).status,200)
  assert.equal((await list())[0].category,'Tablets')
  assert.equal(history.length,4)
  assert.ok(history.every(e => e.oldValue === null && String(e.adminId) === user.id && e.adminEmail === user.email && e.changedAt instanceof Date))
  const log = endpoint + '/history'
  assert.equal((await request(log,'GET')).status,401)
  assert.equal((await request(log+'?field=name','GET',undefined,true)).status,400)
  assert.equal((await patch({stock:10,sellingPrice:13,purchasePrice:10.5})).status,200)
  assert.equal(history.length,6)
  const read = async query => (await request(log+query,'GET',undefined,true)).json()
  const stock = await read('?field=stock&limit=1')
  assert.equal(stock.hasMore,true)
  assert.equal(stock.items[0].oldValue,0)
  assert.equal(stock.items[0].newValue,10)
  const price = await read('?field=sellingPrice')
  assert.equal(price.items[0].oldValue,12)
  assert.equal(price.items[0].newValue,13)
  failWrite = true
  assert.equal((await patch({stock:22})).status,409)
  assert.equal(row.stock,10)
  assert.equal(history.length,6)
  failWrite = false
  cat.visible = false
  assert.deepEqual(await list(),[])
  cat.visible = true
  row.expiryDate = '2001-01-01'
  assert.deepEqual(await list(),[])
  assert.equal((await (await request(path,'GET',undefined,true)).json()).medicines.length,1)
  assert.equal((await request(endpoint,'DELETE',undefined,true)).status,204)
  assert.equal((await patch({stock:3})).status,404)
  assert.equal((await read('')).items.length,6)
})

