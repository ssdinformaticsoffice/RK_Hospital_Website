import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import Admin from '../src/models/Admin.js'
import Category from '../src/models/Category.js'
import { generateToken } from '../src/utils/generateToken.js'

test('category management with simulated storage', async t => {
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
  const path = 'admin/categories'
  const create = data => request(path, 'POST', data, true)
  for (const method of ['GET','POST','PATCH','DELETE']) {
    const endpoint = ['PATCH','DELETE'].includes(method) ? path + '/' + user.id : path
    assert.equal((await request(endpoint, method)).status, 401)
  }
  t.mock.method(Admin, 'findOne', async () => user)
  let row
  t.mock.method(Category, 'create', async data => {
    if (row && !row.archived && row.nameKey === data.nameKey) throw Object.assign(new Error(), {code:11000})
    row = new Category(data)
    await row.validate()
    return row
  })
  const match = filter => Object.entries(filter).every(([key,value]) => String(row[key]) === String(value))
  t.mock.method(Category, 'find', filter => ({
    sort() { return this },
    lean: () => match(filter) ? [row] : [],
  }))
  t.mock.method(Category, 'findOneAndUpdate', async (filter, update) => match(filter) ? row.set(update.$set) : null)
  t.mock.method(Category, 'updateOne', async (filter, update) => {
    if (!match(filter)) return {matchedCount:0}
    row.set(update.$set)
    return {matchedCount:1}
  })
  for (const bad of [{name:' '},{visible:true},{name:'A',order:-1},{name:'A',archived:true}]) {
    assert.equal((await create(bad)).status,400)
  }
  assert.equal((await create({name:' Tablets '})).status,201)
  assert.equal((await create({name:'TABLETS'})).status,409)
  const endpoint = path + '/' + row.id
  const list = async () => (await (await request('categories','GET')).json()).items
  assert.deepEqual(await list(),[])
  assert.equal((await (await request(path,'GET',undefined,true)).json()).items.length,1)
  assert.equal((await request(endpoint,'PATCH',{name:'Capsules',visible:true,order:1},true)).status,200)
  assert.equal(row.nameKey,'capsules')
  assert.equal((await list())[0].name,'Capsules')
  assert.equal((await request(endpoint,'DELETE',undefined,true)).status,204)
  assert.equal(row.archived,true)
  assert.deepEqual(await list(),[])
  assert.equal((await request(endpoint,'PATCH',{visible:true},true)).status,404)
})
