import 'dotenv/config'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { connectDB } from '../config/db.js'
import Admin from '../models/Admin.js'
import { validEmail, validPassword } from '../validators/authValidator.js'

async function createAdmin() {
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
    if (!validEmail(email)) throw new Error('Enter a valid email')
    hidden = true
    process.stdout.write('Password (12+ characters, max 72 bytes, hidden): ')
    password = await rl.question('')
    process.stdout.write('\nConfirm password: ')
    const confirm = await rl.question('')
    console.log()
    if (!validPassword(password) || password !== confirm) throw new Error('Invalid or mismatched password')
  } finally {
    rl.close()
  }

  await connectDB()
  await Admin.init()
  await Admin.create({ email, passwordHash: await bcrypt.hash(password, 12) })
  console.log('Admin created successfully')
}

try {
  await createAdmin()
} catch (error) {
  const safe = ['Enter a valid email', 'Invalid or mismatched password', 'Use an interactive terminal']
  console.error(error.code === 11000 ? 'Admin already exists' :
    safe.includes(error.message) ? error.message : 'Could not create admin. Check the database connection.')
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
