import { defineConfig } from 'vite'
import fs from 'fs'
import path from 'path'

function copyRootAssetsToDist() {
  return {
    name: 'copy-root-assets-to-dist',
    closeBundle() {
      const outDir = path.resolve('dist')
      fs.mkdirSync(outDir, { recursive: true })
      for (const file of ['quickgram-features.js', 'privacy-policy.html', 'terms.html']) {
        const src = path.resolve(file)
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, path.join(outDir, file))
        }
      }
    }
  }
}

export default defineConfig({
  base: './',
  plugins: [copyRootAssetsToDist()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: 'index.html'
    }
  }
})
