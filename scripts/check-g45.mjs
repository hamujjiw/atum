// G45 (Pedoman): kalimat Paw ditulis seperti tulisan Jepang biasa, mulai Paw 3.
//  a. Bacaan pasti: kanaOf(kalimat) sama dengan kalimat yang setiap kata slotnya dikembalikan ke kananya. Suara
//     dibuat dari kanaOf, jadi kata berkanji yang salah potong atau salah baca (人 じん untuk ひと) ketahuan di sini.
//  b. Tidak ada kanji tanpa bacaan: kanaOf(kalimat) tidak menyisakan kanji.
//  c. Kanji yang kartunya sudah diajarkan tidak ditulis kana lagi (がくせい di Paw 36), kecuali kata di
//     tools/content-generator/kana_tetap.json. Angka Arab (3時) tidak dihitung.
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'
import { loadPaws } from './check-g44.mjs'

export const FIRST_KANJI_PAW = 3
const KANJI = /[㐀-䶿一-鿿々]/g
const pawNumber = (id) => Number(id.replace('paw-', ''))

export const kanaTetap = JSON.parse(
  readFileSync(new URL('../tools/content-generator/kana_tetap.json', import.meta.url), 'utf8'),
)

/** Semua baris kalimat (objek dengan `jp` dan `words`) di satu Paw, termasuk kartu, soal, pilihan, dan sesi. */
export function pawLines(paw) {
  const out = []
  const walk = (value) => {
    if (Array.isArray(value)) value.forEach(walk)
    else if (value && typeof value === 'object') {
      if (typeof value.jp === 'string' && Array.isArray(value.words)) out.push(value)
      for (const [key, child] of Object.entries(value)) if (key !== 'words') walk(child)
    }
  }
  walk(paw.steps)
  return out
}

/** Kata Paw: kunci ke kana dan semua ejaan tulisnya (ejaan kata ditambah kata pembawa kartu kanji). */
export function wordIndex(paws) {
  const words = new Map()
  for (const paw of paws)
    for (const word of paw.words ?? [])
      words.set(word.key, { jp: word.jp, spellings: new Set(word.spellings ?? []) })
  for (const paw of paws)
    for (const carrier of paw.carriers ?? []) {
      const word = words.get(carrier.word)
      if (word && carrier.jp !== word.jp) word.spellings.add(carrier.jp)
    }
  return words
}

/** Kanji yang kartunya sudah diajarkan sampai Paw tertentu. */
export function taughtBy(paws) {
  const taught = new Map()
  const seen = new Set()
  for (const paw of paws) {
    for (const carrier of paw.carriers ?? []) seen.add(carrier.char)
    taught.set(paw.id, new Set(seen))
  }
  return taught
}

/** Kalimat dengan setiap ejaan kata slotnya dikembalikan ke kana. */
export function kanaLine(line, words) {
  const forms = line.words
    .flatMap((key) => {
      const word = words.get(key)
      if (!word) return []
      // Hanya ejaan berkanji atau berangka; ejaan kana (なに untuk なん) tidak perlu dikembalikan.
      return [...word.spellings]
        .filter((spelling) => /[㐀-䶿一-鿿々0-9]/.test(spelling))
        .map((spelling) => [spelling, word.jp])
    })
    .sort((a, b) => b[0].length - a[0].length)
  let out = line.jp
  for (const [spelling, kana] of forms) out = out.split(spelling).join(kana)
  return out
}

/** kanaOf aplikasi (lewat Vite, karena contentService memakai alias dan impor JSON). */
export async function loadKanaOf() {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
    logLevel: 'error',
  })
  const { kanaOf } = await server.ssrLoadModule('/src/services/local/contentService.ts')
  await server.close()
  return kanaOf
}

export function checkG45(kanaOf, paws = loadPaws()) {
  const words = wordIndex(paws)
  const taught = taughtBy(paws)
  const keep = new Set(kanaTetap.kata)
  const misread = []
  const unread = []
  const kana = []
  const seen = new Set()
  for (const paw of paws) {
    if (pawNumber(paw.id) < FIRST_KANJI_PAW) continue
    const known = taught.get(paw.id)
    for (const line of pawLines(paw)) {
      const id = `${paw.id} ${line.jp}`
      if (seen.has(id)) continue
      seen.add(id)
      const reading = kanaOf(line.jp)
      if (reading.match(KANJI)) unread.push({ pawId: paw.id, jp: line.jp, reading })
      else if (reading !== kanaOf(kanaLine(line, words)))
        misread.push({
          pawId: paw.id,
          jp: line.jp,
          reading,
          expected: kanaOf(kanaLine(line, words)),
        })
      for (const key of line.words) {
        const word = words.get(key)
        if (!word || keep.has(word.jp) || !line.jp.includes(word.jp)) continue
        // Kanji berbacaan ganda (時 じ/とき) yang berdiri sendiri tetap kana; bacaannya baru pasti di dalam kalimat.
        if (
          line.jp === word.jp &&
          [...word.spellings].some((form) => form in (kanaTetap.bacaanGanda ?? {}))
        )
          continue
        const spelling = [...word.spellings].find(
          (form) => form.match(KANJI) && form.match(KANJI).every((char) => known.has(char)),
        )
        if (spelling && ![...word.spellings].some((form) => line.jp.includes(form)))
          kana.push({ pawId: paw.id, jp: line.jp, word: word.jp, spelling })
      }
    }
  }
  return { misread, unread, kana }
}
