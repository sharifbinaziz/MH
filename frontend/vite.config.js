import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Makes dist/index.html work when opened directly from disk (file://):
// relative paths, a single classic script (no type="module"), no crossorigin.
const fileFriendlyHtml = () => ({
  name: 'file-friendly-html',
  apply: 'build',
  enforce: 'post',
  transformIndexHtml(html) {
    return html
      .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/g, '<script defer src="$1"></script>')
      .replace(/ crossorigin/g, '')
  },
})

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), fileFriendlyHtml()],
  build: {
    rollupOptions: {
      output: { format: 'iife', inlineDynamicImports: true },
    },
  },
})
