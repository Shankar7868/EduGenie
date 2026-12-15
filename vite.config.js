import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path"
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      '/api/webhook': {
        target: process.env.VITE_N8N_PROXY_TARGET || 'http://localhost:5678/webhook',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/webhook/, '')
      }
    }
  }
})
