import { defineConfig } from 'vite'

export default defineConfig({
  publicDir: 'www',
  build: {
    outDir: 'www',
    emptyOutDir: false,
    rollupOptions: {
      input: 'www/index.html',
      external: [/^https?:\/\//]
    }
  }
})
