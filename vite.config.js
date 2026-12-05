import { defineConfig } from 'vite'

export default defineConfig({
  base: '/eternally-ily/',

  server: {
    host: '0.0.0.0',
    port: 4192,
    strictPort: true,
  },

  build: {
    target: 'es2020',
  },
})