import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import bcrypt from 'bcryptjs'
import Admin from '../src/models/Admin.js'

test('admin authentication using a simulated database', async t => {
  process.env.JWT_SECRET = randomUUID()
  process.env.ADMIN_ORIGIN = 'http://localhost:5174'
  process.env.FRONTEND_ORIGIN = 'http://localhost:5173'
  process.env.NODE_ENV = 'production'
  const { default: app } = await import('../src/app.js')
  const password = randomUUID()
  const email = 'test@example.invalid'
  const user = new Admin({ email, passwordHash: await bcrypt.hash(password, 4) })
  t.mock.method(Admin, 'findOne', filter => {
    if (filter.email) return { select: () => filter.email === email ? user : null }
    const match = filter._id === user.id && filter.sessionId === user.sessionId && user.active ? user : null
    return { select: () => match, then: resolve => resolve(match) }
  })
  t.mock.method(Admin, 'updateOne', (filter, update) => {
    if (filter.passwordHash && filter.passwordHash !== user.passwordHash) return { matchedCount: 0 }
    if (update.$set?.passwordHash) user.passwordHash = update.$set.passwordHash
    user.sessionId = update.$set?.sessionId
    return { matchedCount: 1 }
  })
  const server = app.listen(0, '127.0.0.1')
  t.after(() => { server.close(); server.closeAllConnections() })
  await once(server, 'listening')
  const request = (path, cookie = '', body, origin = process.env.ADMIN_ORIGIN) =>
    fetch('http://127.0.0.1:' + server.address().port + '/api/admin/' + path, {
      method: path === 'me' ? 'GET' : 'POST',
      headers: { cookie, origin, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  assert.equal((await request('me')).status, 401)
  assert.equal((await request('login', '', {}, process.env.FRONTEND_ORIGIN)).status, 403)
  assert.equal((await request('login', '', {})).status, 400)
  assert.equal((await request('login', '', {email, password:randomUUID()})).status, 401)
  const result = await request('login', '', {email,password})
  assert.equal(result.status, 200)
  assert.deepEqual(await result.json(), {admin:{id:user.id,email}})
  const header = result.headers.get('set-cookie')
  for (const flag of ['HttpOnly','Secure','SameSite=Strict','Path=/api/admin']) assert(header.includes(flag))
  const cookie = header.split(';')[0]
  assert.equal((await request('me', cookie)).status, 200)
  const session = await (await request('me',cookie)).json()
  assert.ok(session.admin.expiresAt > Date.now())
  const newPassword = randomUUID()
  const change = (currentPassword, next, token=cookie) =>
    request('change-password',token,{currentPassword,newPassword:next})
  assert.equal((await change(password,newPassword,'')).status,401)
  assert.equal((await change(password,password)).status,400)
  assert.equal((await change(password,'short')).status,400)
  assert.equal((await change(randomUUID(),newPassword)).status,400)
  const changed = await change(password,newPassword)
  assert.equal(changed.status,204)
  assert.match(changed.headers.get('set-cookie'),/rk_admin=;/)
  assert.equal((await request('me',cookie)).status,401)
  assert.equal(await bcrypt.compare(password,user.passwordHash),false)
  const again = await request('login','',{email,password:newPassword})
  assert.equal(again.status,200)
  const fresh = again.headers.get('set-cookie').split(';')[0]
  assert.equal((await request('logout', fresh)).status,204)
  assert.equal((await request('me',fresh)).status,401)
  assert.equal((await request('me', cookie)).status, 401)
  for(let i=0;i<3;i++) await request('login','',{})
  assert.equal((await request('login','',{})).status,429)
})

