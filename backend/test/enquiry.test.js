import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import Admin from '../src/models/Admin.js'
import Enquiry from '../src/models/Enquiry.js'
import { generateToken } from '../src/utils/generateToken.js'

test('contact submission and admin review with simulated storage', async t => {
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
  let saved
  t.mock.method(Enquiry, 'create', async data => {
    saved = new Enquiry(data)
    await saved.validate()
  })
  const data = {name:' Test ',phone:'+91 9876543210',message:'Timings?',status:'resolved'}
  for (const invalid of [{phone:'123'}, {message:' '}, {name:[]}, {email:'bad'}]) {
    assert.equal((await request('enquiries','POST',{...data,...invalid})).status,400)
  }
  assert.equal(saved,undefined)
  const result = await request('enquiries','POST',data)
  assert.equal(result.status,201)
  assert.deepEqual(await result.json(),{success:true})
  assert.equal(saved.phone,'9876543210')
  assert.equal(saved.status,'new')
  const path = 'admin/enquiries'
  const update = path + '/' + saved.id + '/status'
  assert.equal((await request(path,'GET')).status,401)
  assert.equal((await request(update,'PATCH',{status:'resolved'})).status,401)
  t.mock.method(Admin,'findOne',async()=>user)

  t.mock.method(Enquiry,'find',()=>({sort(){return this},skip(){return this},limit(){return this},lean(){return [saved]}}))
  let filter
  t.mock.method(Enquiry,'countDocuments',async query=>{ filter = query; return 1 })
  assert.equal((await request(path+'?q=one&q=two','GET',undefined,true)).status,400)
  await request(path+'?status=new&q=a.b','GET',undefined,true)
  assert.equal(filter.status,'new')
  assert.ok(filter.$or[0].name.test('A.B'))
  assert.ok(!filter.$or[0].name.test('axb'))
  await request(path+'?q=%2B91%2098765','GET',undefined,true)
  assert.ok(filter.$or.at(-1).phone.test('9876543210'))
  t.mock.method(Enquiry,'updateOne',async (filter,change)=>{
    assert.equal(filter._id,saved.id)
    saved.status=change.$set.status
    return {matchedCount:1}
  })
  const list = await request(path,'GET',undefined,true)
  assert.equal((await list.json()).items[0].name,'Test')
  assert.equal((await request(update,'PATCH',{status:'bad'},true)).status,400)
  assert.equal((await request(update,'PATCH',{status:'resolved'},true)).status,200)
  assert.equal(saved.status,'resolved')
})

