import { copyFileSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const outDir = 'dist-artifact'
const assets = readdirSync(join(outDir, 'assets'))
const jsFiles = assets.filter((name) => name.endsWith('.js'))
const cssFiles = assets.filter((name) => name.endsWith('.css'))

if (jsFiles.length !== 1 || cssFiles.length !== 1) {
  throw new Error(`Harus tepat satu JS dan satu CSS, dapat: ${assets.join(', ')}`)
}

const read = (name) => readFileSync(join(outDir, 'assets', name), 'utf8')
// U+FFFD dari pustaka PDF ditulis sebagai escape, karena penerbit artifact menolak karakter itu apa adanya.
const js = read(jsFiles[0]).replaceAll('</script', '<\\/script').replaceAll('\uFFFD', '\\uFFFD')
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

// Paket suara diterbitkan di sebelah halaman, satu berkas per paket (VITE_VOICE_URL di vite.config.ts), dan
// tidak ikut dibundel.
const voiceDir = 'src/assets/voice'
for (const name of readdirSync(outDir))
  if (/^voice(-\d+)?\.mp3$/.test(name)) rmSync(join(outDir, name))
for (const name of readdirSync(voiceDir)) {
  const pack = /^voice-(\d+)\.bin$/.exec(name)?.[1]
  if (pack === undefined) continue
  copyFileSync(join(voiceDir, name), join(outDir, `voice-${pack}.mp3`))
  console.log(`${join(outDir, `voice-${pack}.mp3`)} dari ${join(voiceDir, name)}`)
}
