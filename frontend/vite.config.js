import { seoPlugin } from './seoPlugin.js'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const port = Number(env.VITE_PORT)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Set VITE_PORT in .env to a valid port')
  }
  return {
    plugins: [react(), tailwindcss(), seoPlugin(env.VITE_SITE_URL)],
    server: { strictPort: true, port }
  }
})

