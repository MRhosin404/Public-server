import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url' // Standard for modern Vite

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Maps 'bootstrap' imports directly to your node_modules folder
      'bootstrap': fileURLToPath(new URL('./node_modules/bootstrap', import.meta.url))
    }
  }
})
