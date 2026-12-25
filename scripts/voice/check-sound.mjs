// Pemeriksa bunyi, bagian dari npm run check:content: setiap klip direkam dari teks kirim yang berlaku sekarang, dan
// setiap klip ber-は/へ sudah didengar tools/voice/ha_he.py, dan setiap klip yang dikirim bertulisan kanji demi nadanya
// sudah didengar tools/voice/nada.py. Tidak butuh kunci Azure: yang dicocokkan hanya sidiknya.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { haHeList } from './ha-he-list.mjs'
import { nadaReading, sentFingerprint, spoken } from './shared.mjs'

const read = (file) => JSON.parse(readFileSync(file, 'utf8'))
execFileSync('node', ['scripts/voice/texts.mjs'], { stdio: ['ignore', 'ignore', 'inherit'] })
const texts = read('scripts/voice/texts.json')

const recorded = new Set(read('scripts/voice/recorded.json'))
const stale = texts.filter((entry) => !recorded.has(sentFingerprint(entry)))
// Sama dengan fingerprint() di tools/voice/ha_he.py.
const fingerprint = (key, sent) =>
  createHash('sha1').update(`${key}|${sent}`).digest('hex').slice(0, 8)
// Huruf tunggal (tab Huruf) didengar tools/voice/vokal.py: デ pernah terdengar "di" (laporan 25 Desember 2026).
const letters = texts
  .filter((entry) => entry.speaker === 'kana')
  .map((entry) => ({
    key: entry.key,
    text: entry.text,
    sidik: fingerprint(entry.key, spoken(entry)),
  }))
if (process.argv.includes('--huruf')) {
  console.log(JSON.stringify(letters))
  process.exit(0)
}
const lettersHeard = new Set(read('scripts/voice/vokal.json').lulus)
const unheardLetters = letters.filter(({ sidik }) => !lettersHeard.has(sidik))
const heard = new Set(read('scripts/voice/ha-he.json').lulus)
const unheard = haHeList().filter(
  ({ key, base, sent }) => !heard.has(fingerprint(key, sent || base || '')),
)
const pitched = texts.filter((entry) => nadaReading(entry))
const pitchHeard = new Set(read('scripts/voice/nada.json').lulus)
const unheardPitch = pitched.filter(
  (entry) => !pitchHeard.has(fingerprint(entry.key, nadaReading(entry))),
)

const report = (list, text) => {
  if (!list.length) return
  const sample = list.slice(0, 5).map((entry) => entry.key)
  console.error(`Galat: ${list.length} ${text} (${sample.join(', ')}).`)
  process.exitCode = 1
}
report(stale, 'klip direkam dari teks yang sudah berubah; jalankan npm run voice')
report(unheard, 'klip belum didengar pemeriksa bunyi; jalankan python3 tools/voice/ha_he.py')
report(
  unheardPitch,
  'klip bertulisan kanji belum didengar; jalankan python3 tools/voice/nada.py --dengar',
)
report(unheardLetters, 'huruf belum didengar; jalankan python3 tools/voice/vokal.py')
if (!process.exitCode)
  console.log(
    `Bunyi: ${texts.length} klip sesuai teks kirimnya, ${haHeList().length} klip ber-は/へ atau berkanji dan ${pitched.length} klip bernada kanji sudah didengar, begitu juga ${letters.length} huruf.`,
  )
