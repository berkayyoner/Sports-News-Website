import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// the API allows CORS from :3001, so keep the dev server there
export default defineConfig({
  plugins: [react()],
  server: { port: 3001 },
  preview: { port: 3001 },
})
