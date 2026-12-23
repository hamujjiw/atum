// Pemeriksa bunyi, bagian dari npm run check:content: setiap klip direkam dari teks kirim yang berlaku sekarang, dan
// setiap klip ber-は/へ sudah didengar tools/voice/ha_he.py. Tidak butuh kunci Azure: yang dicocokkan hanya sidiknya.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { haHeList } from './ha-he-list.mjs'
import { sentFingerprint } from './shared.mjs'

const read = (file) => JSON.parse(readFileSync(file, 'utf8'))
execFileSync('node', ['scripts/voice/texts.mjs'], { stdio: ['ignore', 'ignore', 'inherit'] })
const texts = read('scripts/voice/texts.json')

const recorded = new Set(read('scripts/voice/recorded.json'))
const stale = texts.filter((entry) => !recorded.has(sentFingerprint(entry)))
// Sama dengan fingerprint() di tools/voice/ha_he.py.
const heard = new Set(read('scripts/voice/ha-he.json').lulus)
const unheard = haHeList().filter(
  ({ key, base, sent }) =>
    !heard.has(
      createHash('sha1')
        .update(`${key}|${sent || base || ''}`)
        .digest('hex')
        .slice(0, 8),
    ),
)

const report = (list, text) => {
  if (!list.length) return
  const sample = list.slice(0, 5).map((entry) => entry.key)
  console.error(`Galat: ${list.length} ${text} (${sample.join(', ')}).`)
  process.exitCode = 1
}
report(stale, 'klip direkam dari teks yang sudah berubah; jalankan npm run voice')
report(unheard, 'klip belum didengar pemeriksa bunyi; jalankan python3 tools/voice/ha_he.py')
if (!process.exitCode)
  console.log(
    `Bunyi: ${texts.length} klip sesuai teks kirimnya, ${haHeList().length} klip ber-は/へ atau berkanji sudah didengar.`,
  )
