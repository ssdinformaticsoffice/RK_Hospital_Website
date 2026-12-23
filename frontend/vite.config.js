import { seoPlugin } from './seoPlugin.js'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(() => {
    return {
        plugins: [react(), tailwindcss()],
    }
})
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss(), seoPlugin(env.VITE_SITE_URL)],
  }
})

