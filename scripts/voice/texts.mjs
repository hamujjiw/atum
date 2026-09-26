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
const { speechGlossary, kanaOf } = await server.ssrLoadModule(
  '/src/services/local/contentService.ts',
)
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
  // Satu suku kata (huruf tunggal, partikel) tidak diputar aplikasi, jadi tidak dibuatkan klip.
  if (texts.has(key) || isOneMora(kanaOf(clean))) return
  // Kanji dibacakan dari bacaan kananya supaya VOICEVOX tidak salah baca (日 bisa ひ atau にち).
  // Versi pelan selalu dibuat, juga untuk kata utuh yang tidak perlu dipenggal: tombol kura-kura
  // tidak boleh jatuh ke suara bawaan browser.
  const paced = slow ? slowSpeechText(clean, speechGlossary) : clean
  texts.set(key, { key, text: kanaOf(paced), slow })
}

// Bacaan on dan kun di kartu kanji hanya ditampilkan, tidak diputar.
const SILENT = new Set(['on', 'kun'])

const walk = (value, field) => {
  if (SILENT.has(field)) return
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
