import express from 'express'
import cookieParser from 'cookie-parser'
import authRoutes from './routes/authRoutes.js'
import enquiryRoutes from './routes/enquiryRoutes.js'
import contentRoutes from './routes/contentRoutes.js'
import doctorRoutes from './routes/doctorRoutes.js'
import galleryRoutes from './routes/galleryRoutes.js'
import uploadRoutes from './routes/uploadRoutes.js'
import pharmacyRoutes from './routes/pharmacyRoutes.js'
import categoryRoutes from './routes/categoryRoutes.js'
import medicineRoutes from './routes/medicineRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'
import settingsRoutes from './routes/settingsRoutes.js'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import mongoose from 'mongoose'
import { corsOptions } from './config/cors.js'
import { handleError, notFound } from './middlewares/errorMiddleware.js'

const app = express()
app.use(helmet())
app.use(cors(corsOptions))
app.use('/api', rateLimit({
  windowMs: 60_000,
  limit: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many requests. Try again later.' },
}))
app.use(express.json({ limit: '100kb' }))
app.use(cookieParser())
app.use('/api/admin', authRoutes)
app.use('/api', enquiryRoutes)
app.use('/api', contentRoutes)
app.use('/api', doctorRoutes)
app.use('/api', galleryRoutes)
app.use(uploadRoutes)
app.use('/api', pharmacyRoutes)
app.use('/api', categoryRoutes)
app.use('/api', medicineRoutes)
app.use('/api', dashboardRoutes)
app.use('/api', settingsRoutes)

app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1
  res.set('Cache-Control', 'no-store').status(connected ? 200 : 503)
    .json({ status: connected ? 'ok' : 'unavailable' })
})

app.use(notFound)
app.use(handleError)
export default app
