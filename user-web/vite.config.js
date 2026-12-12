import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// the API allows CORS from :3000, so keep the dev server there
export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  preview: { port: 3000 },
})
