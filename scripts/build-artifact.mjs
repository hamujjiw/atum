import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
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

const html = `<meta charset="utf-8">
<title>Mockup atum</title>
<meta name="theme-color" content="#3A5BC7">
<style>${css}</style>
<div id="root"></div>
<script type="module">${js}</script>
`

const target = join(outDir, 'atum.html')
writeFileSync(target, html)
console.log(`${target} (${(html.length / 1024).toFixed(0)} KB)`)

// Paket suara diterbitkan di sebelah halaman (VITE_VOICE_URL di .env.artifact).
const voice = assets.find((name) => name.endsWith('.bin'))
if (voice) {
  copyFileSync(join(outDir, 'assets', voice), join(outDir, 'voice.mp3'))
  console.log(`${join(outDir, 'voice.mp3')} dari ${voice}`)
}
