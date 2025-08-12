import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
  ],
  server: {
    proxy: {
      '/api/dlocal': {
        target: 'https://checkout.dlocalgo.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/dlocal/, ''), // Ajusta el path según tu API
      },
    }
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})
