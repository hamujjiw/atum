/**
 * Menggabungkan hasil `vite build --mode artifact` menjadi satu berkas HTML
 * untuk dipublikasikan sebagai artifact di claude.ai (pratinjau mockup).
 * Artifact membungkus berkas dengan <html>, <head>, dan <body> sendiri,
 * jadi hasilnya hanya berisi judul, gaya, elemen root, dan skrip.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const outDir = 'dist-artifact'
const assets = readdirSync(join(outDir, 'assets'))
const jsFiles = assets.filter((name) => name.endsWith('.js'))
const cssFiles = assets.filter((name) => name.endsWith('.css'))

if (jsFiles.length !== 1 || cssFiles.length !== 1) {
  throw new Error(`Harus tepat satu JS dan satu CSS, dapat: ${assets.join(', ')}`)
}

const read = (name) => readFileSync(join(outDir, 'assets', name), 'utf8')
const js = read(jsFiles[0]).replaceAll('</script', '<\\/script')
const css = read(cssFiles[0]).replaceAll('</style', '<\\/style')

const html = `<title>Mockup Manabi</title>
<meta name="theme-color" content="#E0533D">
<style>${css}</style>
<div id="root"></div>
<script type="module">${js}</script>
`

const target = join(outDir, 'manabi.html')
writeFileSync(target, html)
console.log(`${target} (${(html.length / 1024).toFixed(0)} KB)`)
