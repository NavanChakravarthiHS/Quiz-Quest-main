import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  // Load `.env` from repo root so one file can hold MONGODB_URI (backend) and VITE_* (frontend).
  envDir: path.resolve(__dirname, '..'),
  base: '/',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'qr-vendor': ['html5-qrcode', 'qrcode']
        }
      }
    },
    chunkSizeWarningLimit: 600
  },
  server: {
    port: 3001,
    proxy: {
      '/api': {
        // Must match backend PORT in root .env (default 5005 in backend/server.js)
        target: process.env.VITE_DEV_PROXY_TARGET || 'http://127.0.0.1:5005',
        changeOrigin: true
      }
    }
  }
})