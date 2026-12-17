import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export default defineConfig({
  build: { rolldownOptions: { output: { codeSplitting: { groups: [
    { name: 'editions', test: /[\\/]src[\\/]plan\.ts$/ },
    { name: 'glass', test: /[\\/]components[\\/]liquid-glass[\\/]/ },
  ] } } } },
  plugins: [react(), tailwindcss(), {
  name: 'mere-offline',
  apply: 'build',
  closeBundle() {
    const source = readFileSync('offline/worker.js','utf8')
    const hash = createHash('sha256').update(source)
    const files = readdirSync('dist',{recursive:true, encoding:'utf8'})
      .filter(f => /\.(webp|png|css|js|woff2?|html|webmanifest)$/.test(f) && f !== 'sw.js')
      .sort().map(f => {
        hash.update(f).update(readFileSync(join('dist',f)))
        return f === 'index.html' ? '/' : '/' + f.replaceAll('\\','/')
      })
    writeFileSync('dist/sw.js',source.replace('__VERSION__',hash.digest('hex').slice(0,16))
      .replace('__PRECACHE__',JSON.stringify(files)))
  },
}] })
