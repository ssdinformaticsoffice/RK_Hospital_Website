import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import Admin from '../src/models/Admin.js'
import Doctor from '../src/models/Doctor.js'
import { generateToken } from '../src/utils/generateToken.js'

test('doctor management with simulated storage', async t => {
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
  const path = 'admin/doctors'
  const data = { name: 'Dr. Test', speciality: 'Medicine', qualification: 'MBBS', opdTimings: 'Monday 10 AM' }
  for (const method of ['GET','POST','PATCH','DELETE']) {
    const endpoint = ['PATCH','DELETE'].includes(method) ? path + '/' + user.id : path
    assert.equal((await request(endpoint, method)).status, 401)
  }
  t.mock.method(Admin, 'findOne', async () => user)
  let saved
  t.mock.method(Doctor, 'create', async input => {
    const doc = new Doctor(input)
    await doc.validate()
    return saved = doc
  })
  t.mock.method(Doctor, 'find', filter => ({
    sort() { return this },
    lean: () => saved && (!filter.visible || saved.visible) ? [saved] : [],
  }))
  t.mock.method(Doctor, 'findByIdAndUpdate', async (id, update, options) => {
    assert.equal(options.runValidators, true)
    assert.equal(id, saved.id)
    saved.set(update.$set)
    await saved.validate()
    return saved
  })
  t.mock.method(Doctor, 'findByIdAndDelete', async id => {
    const doc = saved
    if (doc?.id !== id) return null
    saved = null
    return doc
  })
  for (const invalid of [{name:' '},{order:-1},{photo:'//bad.test'},{visible:'true'},{extra:1}]) {
    assert.equal((await request(path,'POST',{...data,...invalid},true)).status,400)
  }
  assert.equal((await request(path,'POST',data,true)).status,201)
  const urlId = path + '/' + saved.id
  const list = async () => (await (await request('doctors','GET')).json()).items
  assert.deepEqual(await list(),[])
  assert.equal((await (await request(path,'GET',undefined,true)).json()).items.length,1)
  assert.equal((await request(urlId,'PATCH',{visible:true,photo:'/images/test.webp'},true)).status,200)
  assert.equal((await list())[0].photo,'/images/test.webp')
  assert.equal((await request(urlId,'DELETE',undefined,true)).status,204)
  assert.deepEqual(await list(),[])
  assert.equal((await request(urlId,'DELETE',undefined,true)).status,404)
})
