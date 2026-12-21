import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import Admin from '../src/models/Admin.js'
import HospitalContent from '../src/models/HospitalContent.js'
import { generateToken } from '../src/utils/generateToken.js'

test('section drafts and publication with simulated storage', async t => {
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
  const rows = new Map()
  t.mock.method(HospitalContent, 'findById', id => ({ lean: () => rows.get(id) }))
  t.mock.method(HospitalContent, 'find', () => ({ lean: () => [...rows.values()].filter(row => row.published) }))
  t.mock.method(HospitalContent, 'updateOne', async ({_id}, change) => {
    const row = { _id, ...rows.get(_id), ...change.$set }
    if (change.$unset) delete row.draft
    await new HospitalContent(row).validate()
    rows.set(_id, row)
  })
  const path = 'admin/content/services'
  const save = (content, action = 'draft') => request(path, 'PUT', { action, content }, true)
  assert.equal((await request(path, 'GET')).status, 401)
  assert.equal((await request(path, 'PUT', {})).status, 401)
  t.mock.method(Admin, 'findOne', async () => user)
  const item = { name: 'Medicine', summary: 'Clinic' }
  const content = { items: [item, { ...item, visible: false, name: 'Hidden' }] }
  assert.equal((await save({items:[{...item, link:'//bad.example'}]})).status, 400)
  assert.equal((await save({...content, extra:true})).status, 400)
  assert.equal((await save(content)).status, 200)
  const read = async path => (await request(path, 'GET')).json()
  assert.equal((await read('content/services')).content, null)
  assert.deepEqual(await read('content'), {})
  assert.equal((await save(content, 'publish')).status, 200)
  assert.equal((await save({items:[]})).status, 200)
  assert.deepEqual(await read('content'), { services: { items:[item] } })
  assert.deepEqual((await read('content/services')).content, { items:[item] })
  const admin = await (await request(path, 'GET', undefined, true)).json()
  assert.deepEqual(admin.draft, {items:[]})
  assert.deepEqual(admin.published, content)
  for (const section of ['home','about','facilities']) {
    const block = {title:'Title',description:'Description'}
    const content = section === 'facilities' ? {items:[block]} : block
    const result = await request('admin/content/' + section, 'PUT', {action:'publish', content}, true)
    assert.equal(result.status, 200)
    assert.deepEqual((await read('content/' + section)).content, content)
  }
})
