import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Same origin for the browser, so no CORS. changeOrigin stays false so Host matches Origin.
      '/api': { target: 'http://localhost:8080', changeOrigin: false },
    },
  },
  build: {
    rolldownOptions: {
      // Keeps libraries in their own cached chunk.
      output: { codeSplitting: { groups: [{ name: 'vendor', test: /node_modules.*\.(m?js|cjs)$/, maxSize: 300_000 }] } },
    },
  },
})