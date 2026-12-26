import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      // Keeps libraries in their own cached chunk.
      output: { codeSplitting: { groups: [{ name: 'vendor', test: /node_modules.*\.(m?js|cjs)$/, maxSize: 300_000 }] } },
    },
  },
})
