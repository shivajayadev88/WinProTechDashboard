import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// All API routes proxy to the Account Processing backend on port 8081
const ACCOUNT_BACKEND = 'http://localhost:8081'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api/auth': {
        target: ACCOUNT_BACKEND,
        changeOrigin: true,
        secure: false,
      },
      '/api/users': {
        target: ACCOUNT_BACKEND,
        changeOrigin: true,
        secure: false,
      },
      '/api/clients': {
        target: ACCOUNT_BACKEND,
        changeOrigin: true,
        secure: false,
      },
      '/api/roles': {
        target: ACCOUNT_BACKEND,
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
