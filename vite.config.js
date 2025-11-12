// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Dev proxy to your current n8n URL (ngrok or localhost)
      '/api': {
        target: 'http://localhost:5678', // n8n default port
        changeOrigin: true,
        secure: false, // Set to false for localhost
        rewrite: (path) => {
          // /api/webhook -> /webhook
          // /api/webhook/chat -> /webhook/chat
          return path.replace(/^\/api/, '')
        },
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, res) => {
            console.log('Proxy error:', err)
          })
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            console.log('Proxying request:', req.method, req.url, '->', proxyReq.path)
          })
        },
      },
    },
  },
  preview: { port: 4173 },
})
