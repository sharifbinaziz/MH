import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // npm run dev:web -> sends /api calls to the Worker started with npm run dev:api
    proxy: { '/api': 'http://127.0.0.1:8787' },
  },
})
