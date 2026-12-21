import 'dotenv/config'
import app from './src/app.js'
import { connectDB } from './src/config/db.js'

const port = Number(process.env.PORT || 5000)

try {
  await connectDB()
  console.log('MongoDB connected')
} catch (error) {
  console.error(error.message)
  process.exit(1)
}

app.listen(port, () => console.log('RK Hospital API listening on', port))
