import mongoose from 'mongoose'
import { migrateLocalMedia } from '../services/mediaStorage.js'

export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim()
  if (!uri || /<[^>]+>/.test(uri)) {
    throw new Error('Set MONGODB_URI in backend/.env to your MongoDB Atlas connection string.')
  }

  try {
    await mongoose.connect(uri, {
      dbName: process.env.MONGODB_DB_NAME?.trim() || 'rk_hospital',
      serverSelectionTimeoutMS: 10000,
    })
    await mongoose.connection.db.command({ ping: 1 })
    await migrateLocalMedia()
  } catch (error) {
    await mongoose.disconnect().catch(() => {})
    // Driver errors can contain connection details. Only log safe diagnostics.
    if (error.code === 18 || error.codeName === 'AuthenticationFailed') {
      throw new Error('Atlas authentication failed. Check the database user and password.')
    }
    throw new Error('MongoDB connection failed. Check MONGODB_URI, Atlas network access and cluster availability.')
  }
}
