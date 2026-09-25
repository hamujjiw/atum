// Mengumpulkan semua teks Jepang yang bisa diputar aplikasi, beserta versi pelannya.
// Keluaran: scripts/voice/texts.json, dipakai scripts/voice/synth.mjs.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'

const JP = /[぀-ヿ一-鿿]/
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})
const { slowSpeechText } = await server.ssrLoadModule('/src/domain/slowSpeech.ts')
const { voiceKey, isOneMora } = await server.ssrLoadModule('/src/domain/voice.ts')
const { glossary } = await server.ssrLoadModule('/src/services/local/contentService.ts')
await server.close()

const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(join(dir, entry.name))
      : entry.name.endsWith('.json') && entry.name !== 'strokes.json'
        ? [join(dir, entry.name)]
        : [],
  )

const texts = new Map()
// Tombol pelan hanya ada untuk teks audio (audioText), jadi versi pelan dibuat untuk teks itu saja.
const add = (text, slow) => {
  const clean = text.trim()
  // Lewati penjelasan campuran bahasa Indonesia dan label pola seperti 〜は〜です.
  if (!JP.test(clean) || /^[っッー]+$/.test(clean) || /[A-Za-z〜~]/.test(clean)) return
  const key = voiceKey(clean, slow)
  if (texts.has(key)) return
  const speak = slow ? slowSpeechText(clean, glossary) : clean
  if (slow && speak === clean) return
  texts.set(key, { key, text: speak, slow, oneMora: !slow && isOneMora(clean) })
}

const walk = (value, field) => {
  if (typeof value === 'string') {
    add(value, false)
    if (field === 'audioText') add(value, true)
  } else if (Array.isArray(value)) value.forEach((item) => walk(item, field))
  else if (value && typeof value === 'object')
    Object.entries(value).forEach(([key, item]) => walk(item, key))
}

for (const file of files('content')) walk(JSON.parse(readFileSync(file, 'utf8')))

const list = [...texts.values()].sort((a, b) => a.key.localeCompare(b.key, 'ja'))
writeFileSync('scripts/voice/texts.json', `${JSON.stringify(list, null, 1)}\n`)
const slow = list.filter((entry) => entry.slow).length
console.log(`${list.length} teks (${slow} versi pelan) → scripts/voice/texts.json`)
