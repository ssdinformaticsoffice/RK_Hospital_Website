import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import Admin from '../src/models/Admin.js'
import Gallery from '../src/models/Gallery.js'
import { generateToken } from '../src/utils/generateToken.js'

test('gallery management with simulated storage', async t => {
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
  const path = 'admin/gallery'
  const data = { title: 'Ward', category: 'Facilities', src: '/images/ward.webp', caption: 'Test' }
  for (const method of ['GET','POST','PATCH','DELETE']) {
    const endpoint = ['PATCH','DELETE'].includes(method) ? path + '/' + user.id : path
    assert.equal((await request(endpoint, method)).status, 401)
  }
  t.mock.method(Admin, 'findOne', async () => user)
  let saved
  t.mock.method(Gallery, 'create', async input => {
    const doc = new Gallery(input)
    await doc.validate()
    return saved = doc
  })
  t.mock.method(Gallery, 'find', filter => ({
    sort() { return this },
    lean: () => saved && (!filter.category || filter.category === saved.category) && (!filter.visible || saved.visible) ? [saved] : [],
  }))
  t.mock.method(Gallery, 'findByIdAndUpdate', async (id, update, options) => {
    assert.equal(options.runValidators, true)
    assert.equal(id, saved.id)
    saved.set(update.$set)
    await saved.validate()
    return saved
  })
  t.mock.method(Gallery, 'findByIdAndDelete', async id => {
    const doc = saved
    if (doc?.id !== id) return null
    saved = null
    return doc
  })
  for (const invalid of [{title:' '},{order:-1},{src:'//bad.test/x.png'},{category:'All'},{src:'/../a.jpg'},{visible:'true'},{extra:1}]) {
    assert.equal((await request(path,'POST',{...data,...invalid},true)).status,400)
  }
  assert.equal((await request(path,'POST',data,true)).status,201)
  const urlId = path + '/' + saved.id
  const list = async () => (await (await request('gallery','GET')).json()).items
  assert.deepEqual(await list(),[])
  assert.equal((await (await request(path,'GET',undefined,true)).json()).items.length,1)
  assert.equal((await request(urlId,'PATCH',{visible:true,src:'/images/test.webp'},true)).status,200)
  assert.deepEqual((await (await request('gallery?category=Surgery','GET')).json()).items, [])
  assert.equal((await request('gallery?category=A&category=B','GET')).status, 400)
  assert.equal((await list())[0].src,'/images/test.webp')
  assert.equal((await request(urlId,'DELETE',undefined,true)).status,204)
  assert.deepEqual(await list(),[])
  assert.equal((await request(urlId,'DELETE',undefined,true)).status,404)
})

