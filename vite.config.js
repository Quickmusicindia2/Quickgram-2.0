// Quickgram - Vite config (ROOT me rakhna hai, package.json ke saath)
// PROBLEM: app.js me "https://www.gstatic.com/..." se import hai.
// Bina is config ke `vite build` usko resolve karne ki koshish karta hai aur FAIL ho jata hai,
// isliye GitHub Action purana dist / purana APK hi banata tha aur Back fix kabhi APK me aata hi nahi tha.
// FIX: https:// wale imports ko external rakho - browser / WebView unko CDN se hi load karega.
import { defineConfig } from 'vite'

export default defineConfig({
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: 'index.html',
      external: [/^https?:\/\//],
      output: {
        // CDN imports ko bahar rakho, unko bundle mat karo
        paths: {}
      }
    }
  }
})
