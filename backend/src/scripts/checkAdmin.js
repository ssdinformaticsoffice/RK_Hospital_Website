import 'dotenv/config'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'

const origin = process.env.BACKEND_URL?.trim().replace(/\/+$/, '') || ('http://127.0.0.1:' + Number(process.env.PORT || 5000))
const base = origin + '/api/'

async function request(path, expected, options = {}) {
  const response = await fetch(base + path, {
    ...options, redirect: 'error', signal: AbortSignal.timeout(12000),
  })
  if (response.status !== expected) {
    throw new Error(path + ' returned HTTP ' + response.status)
  }
  return response
}

async function check() {
  const health = await fetch(origin + '/', { redirect: 'error', signal: AbortSignal.timeout(12000) })
  if (health.status !== 200) throw new Error('/ returned HTTP ' + health.status)
  if (!process.stdin.isTTY) throw new Error('Use an interactive terminal')
  let hidden = false
  const output = new Writable({
    write(chunk, encoding, done) {
      if (!hidden) process.stdout.write(chunk)
      done()
    },
  })
  const rl = createInterface({ input: process.stdin, output, terminal: true, historySize: 0 })
  let email, password
  try {
    email = (await rl.question('Admin email: ')).trim().toLowerCase()
    hidden = true
    process.stdout.write('Password (hidden): ')
    password = await rl.question('')
    console.log()
  } finally {
    rl.close()
  }
  const login = await request('admin/login', 200, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const token = (await login.json()).token
  if (typeof token !== 'string' || !token) throw new Error('Missing login token')
  const headers = { authorization: 'Bearer ' + token }
  try {
    const me = await request('admin/me', 200, { headers })
    if ((await me.json()).admin?.email !== email) throw new Error('Account mismatch')
  } finally {
    await request('admin/logout', 204, { method: 'POST', headers })
  }
  await request('admin/me', 401, { headers })
  console.log('Login, profile, logout and session checks passed')
}

check().catch(error => {
  console.error(error.cause?.code === 'ECONNREFUSED' ? 'Start the backend with npm run dev first.' : error.message)
  process.exitCode = 1
})
