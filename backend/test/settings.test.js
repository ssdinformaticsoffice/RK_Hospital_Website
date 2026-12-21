import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import Admin from '../src/models/Admin.js'
import WebsiteSettings from '../src/models/WebsiteSettings.js'
import { generateToken } from '../src/utils/generateToken.js'

test('settings profile publication with simulated storage', async t => {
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
  let row
  t.mock.method(WebsiteSettings, 'findById', () => ({ lean: () => row }))
  t.mock.method(WebsiteSettings, 'updateOne', async (filter, update, options) => {
    assert.ok(options.upsert && options.runValidators)
    const doc = new WebsiteSettings({ ...row, ...filter, ...update.$set })
    if (update.$unset) doc.draft = undefined
    await doc.validate()
    row = doc.toObject()
  })
  const path = 'admin/settings'
  const details = { name:'Test Hospital',phone:'9876543210',whatsapp:'+919876543210',address:'Test Road',email:'test@example.org',mapUrl:'https://www.google.com/maps/search/?api=1&query=test',instagram:'https://instagram.com/test',logo:'/uploads/hospital/' + randomUUID() + '.webp' }
  const save = (settings, action = 'draft') => request(path, 'PUT', { action, settings }, true)
  const read = async () => (await request('settings', 'GET')).json()
  assert.equal((await request(path,'GET')).status,401)
  assert.equal((await request(path,'PUT',{})).status,401)
  t.mock.method(Admin,'findOne',async()=>user)
  for (const invalid of [{name:' '},{phone:'123'},{whatsapp:[]},{address:'x'.repeat(501)},{email:'bad'},{logo:'//bad.test'},{mapUrl:'https://google.com/other'},{instagram:'https://instagram.com.bad.test'},{facebook:'javascript:test'},{extra:1}]) {
    assert.equal((await save({...details,...invalid})).status,400)
  }
  assert.equal((await save(details)).status,200)
  assert.deepEqual(await read(),{settings:null,publishedAt:null})
  assert.equal((await save(details,'publish')).status,200)
  assert.equal(row.draft,undefined)
  const draft = {...details, name:'New Name'}
  assert.equal((await save(draft)).status,200)
  const live = await read()
  assert.deepEqual(live.settings,details)
  assert.ok(live.publishedAt)
  assert.equal(live.draft,undefined)
  assert.deepEqual((await (await request(path,'GET',undefined,true)).json()).draft,draft)
})

