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
      // Guarantee index.html loads ./app.js directly with relative path (no bare import "app.js" failure in Android WebView)
      const distHtmlPath = path.join(outDir, 'index.html')
      if (fs.existsSync(distHtmlPath)) {
        let html = fs.readFileSync(distHtmlPath, 'utf-8')
        html = html.replace(/<script\s+type="module"[^>]*src="[^"]*\/assets\/index-[^"]+\.js"[^>]*><\/script>/gi, '')
        if (!html.includes('src="./app.js"') && !html.includes('src="app.js"')) {
          html = html.replace('<script src="instagram-features.js"></script>', '<script type="module" src="./app.js"></script>\n<script src="./instagram-features.js"></script>')
        }
        fs.writeFileSync(distHtmlPath, html, 'utf-8')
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
