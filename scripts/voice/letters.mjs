// Memasang rekaman huruf pilihan tools/voice/huruf.py ke cache klip, lalu `npm run voice` menyusun paketnya.
// Pakai: node scripts/voice/letters.mjs <folder berisi あ.wav dan あ_pelan.wav>. Hiragana dan Katakana memakai rekaman
// yang sama. Huruf yang tidak ada di folder tetap memakai klip lamanya.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { CACHE, encode, fillCacheFromPacks, pcm16 } from './pack.mjs'
import { clipHash, spoken } from './shared.mjs'

const folder = process.argv[2]
if (!folder) throw new Error('Tulis folder rekamannya')
execFileSync('node', ['scripts/voice/texts.mjs'], { stdio: 'inherit' })
const letters = JSON.parse(readFileSync('scripts/voice/texts.json', 'utf8')).filter(
  (entry) => entry.speaker === 'kana',
)
mkdirSync(CACHE, { recursive: true })
fillCacheFromPacks(letters, clipHash)
let placed = 0
for (const entry of letters) {
  const file = join(folder, `${spoken(entry)}${entry.slow ? '_pelan' : ''}.wav`)
  if (!existsSync(file)) continue
  writeFileSync(join(CACHE, `${clipHash(entry)}.mp3`), encode(pcm16(readFileSync(file))))
  placed += 1
}
console.log(`${placed} dari ${letters.length} klip huruf dipasang.`)
