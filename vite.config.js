import { defineConfig } from 'vite'
import fs from 'fs'
import path from 'path'

function copyRootAssetsToDist() {
  return {
    name: 'copy-root-assets-to-dist',
    closeBundle() {
      const outDir = path.resolve('dist')
      fs.mkdirSync(outDir, { recursive: true })
      for (const file of ['app.js', 'instagram-features.js', 'privacy-policy.html', 'terms.html']) {
        const src = path.resolve(file)
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, path.join(outDir, file))
        }
      }
    }
  }
}

export default defineConfig({
  plugins: [copyRootAssetsToDist()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: 'index.html',
      external: (id) => /^https?:\/\//.test(id) || id === 'app.js' || id === './app.js' || id === '@capgo/capacitor-social-login',
      onwarn(warning, warn) {
        if (warning.code === 'UNRESOLVED_IMPORT') return
        if (warning.message && warning.message.includes("can't be bundled without type=\"module\" attribute")) return
        warn(warning)
      }
    }
  }
})
