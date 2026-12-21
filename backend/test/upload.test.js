import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import Admin from '../src/models/Admin.js'
import sharp from 'sharp'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { generateToken } from '../src/utils/generateToken.js'

test('admin image upload and public retrieval', async t => {
  process.env.JWT_SECRET = randomUUID()
  process.env.ADMIN_ORIGIN = 'http://localhost:5174'
  process.env.FRONTEND_ORIGIN = 'http://localhost:5173'
  const dir = await mkdtemp(join(tmpdir(), 'rk-images-'))
  process.env.UPLOAD_DIR = dir
  t.after(() => rm(dir, {recursive:true, force:true}))
  const { default: app } = await import('../src/app.js')
  const server = app.listen(0, '127.0.0.1')
  t.after(() => { server.close(); server.closeAllConnections() })
  await once(server, 'listening')
  const url = 'http://127.0.0.1:' + server.address().port + '/api/'
  const user = new Admin({email:'test@example.invalid'})
  const cookie = 'rk_admin=' + generateToken(user.id, randomUUID())
  function send(folder, data, type = 'image/png', auth = true) {
    const body = new FormData()
    body.append('image', new Blob([data], { type }), 'example.png')
    return fetch(url + 'admin/uploads/' + folder, { method: 'POST', headers: auth ? { cookie } : {}, body })
  }
  const image = sharp({create:{width:24,height:12,channels:3,background:'red'}})
  const png = await image.png().toBuffer()
  assert.equal((await send('gallery', png, 'image/png', false)).status, 401)
  t.mock.method(Admin, 'findOne', async () => user)
  assert.equal((await send('other', png)).status, 404)
  assert.equal((await send('gallery', 'invalid')).status, 415)
  assert.equal((await send('gallery', png, 'image/jpeg')).status, 415)
  assert.equal((await send('gallery', Buffer.alloc(5*1024*1024+1))).status, 413)
  for (const [folder, format] of [['gallery','png'],['doctors','jpeg'],['medicines','webp'],['hospital','png']]) {
    const response = await send(folder, await image.toFormat(format).toBuffer(), 'image/' + format)
    assert.equal(response.status, 201)
    const {src,width,height} = await response.json()
    assert.ok(src.startsWith('/uploads/' + folder + '/'))
    assert.deepEqual([width,height], [24,12])
    const result = await fetch(new URL(src, url))
    assert.equal(result.status, 200)
    assert.equal(result.headers.get('content-type'), 'image/webp')
    assert.equal((await sharp(Buffer.from(await result.arrayBuffer())).metadata()).format, 'webp')
  }
})

