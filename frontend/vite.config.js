import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// proxy /api → backend (dev). host:true เพื่อให้เข้าถึงได้ใน Docker
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        target: process.env.VITE_API_TARGET || 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
})
