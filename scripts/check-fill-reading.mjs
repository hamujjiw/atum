// Bacaan potongan kalimat soal (Pedoman G47): soal isian Paw (L09) dan soal pilih Latihan soal memotong kalimat di
// rumpang, jadi sebuah kata berkanji bisa terbelah (買っ dari 買って, 忘れ dari 忘れてしまいました, 高 dari 高すぎます).
// Potongan itu bukan kata kamus; tanpa kamus soal (src/domain/fillReading.ts) tiap kanjinya jatuh ke bacaan kanji
// tunggal (買 ばい, 高 こう) dan furigana yang tampil salah. Pemeriksa ini membaca bagian sebelum dan sesudah rumpang
// seperti komponennya (HintText dengan kamus soal) dan membandingkan hasilnya dengan bacaan kalimat utuhnya.
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'
import { loadPaws } from './check-g44.mjs'

const BLANK = '（　）'
const KANJI = /[一-龯々]/
const read = (path) =>
  JSON.parse(readFileSync(new URL(`../content/${path}`, import.meta.url), 'utf8'))

/** Fungsi baca aplikasi (lewat Vite, karena contentService memakai alias dan impor JSON). */
export async function loadFillReading() {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
    logLevel: 'error',
  })
  const content = await server.ssrLoadModule('/src/services/local/contentService.ts')
  const { readingLetters } = await server.ssrLoadModule('/src/domain/readingLetters.ts')
  const { fillDictionary } = await server.ssrLoadModule('/src/domain/fillReading.ts')
  await server.close()
  const { displayGlossary, kanjiReadings, kanaOf } = content
  const kanaOfLetters = (text, dictionary) =>
    readingLetters(text, dictionary, kanjiReadings)
      .flatMap((word) => word.units)
      .map((unit) => (unit.kind === 'kanji' ? (unit.kana ?? '？') : unit.text))
      .join('')
  /** Bacaan yang tampil untuk sebelum + jawaban + sesudah, dan bacaan kalimat utuhnya (kamus kata). */
  return function reading(before, answer, after) {
    const dictionary = fillDictionary(before, answer, after, displayGlossary, kanjiReadings)
    return {
      shown:
        kanaOfLetters(before, dictionary) +
        kanaOfLetters(answer, displayGlossary) +
        kanaOfLetters(after, dictionary),
      expected: kanaOf(before + answer + after),
    }
  }
}

function* fillQuestions(paws) {
  for (const paw of paws)
    for (const step of Array.isArray(paw.steps) ? paw.steps : [])
      for (const exercise of Array.isArray(step.exercises) ? step.exercises : [])
        if (exercise.kind === 'drill' && exercise.type === 'L09')
          yield {
            at: `${paw.id} ${exercise.key}`,
            before: exercise.before,
            answer: exercise.choices[exercise.answer],
            after: exercise.after,
          }
}

function* latsolQuestions() {
  for (const level of ['n5', 'n4', 'n3', 'n2']) {
    const pools = read(`latsol-${level}.json`).pools
    for (const poolName of ['tatabahasa', 'kosakata'])
      for (const question of pools[poolName] ?? []) {
        const [before, after, ...rest] = question.text.split(BLANK)
        if (question.kind === 'pilih' && after !== undefined && !rest.length)
          yield {
            at: `latsol-${level} ${question.id}`,
            before,
            answer: question.choices[question.answer],
            after,
            kana: question.kana,
          }
      }
  }
}

const KANJI_RUN = /[一-龯々]+|[^一-龯々]+/g
const KANA_ONLY = /^[ぁ-ゖァ-ヶー]+$/
const escapeRe = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
function partAligns(text, kana) {
  if (!KANJI.test(text)) return text === kana
  const runs = text.match(KANJI_RUN) ?? [text]
  const pat = new RegExp(`^${runs.map((r) => (KANJI.test(r) ? '(.+)' : escapeRe(r))).join('')}$`)
  const m = pat.exec(kana)
  return Boolean(m && m.slice(1).every((g) => g && KANA_ONLY.test(g)))
}

export function checkFillReading(reading, paws = loadPaws()) {
  const problems = []
  let checked = 0
  for (const { at, before, answer, after, kana } of [
    ...fillQuestions(paws),
    ...latsolQuestions(),
  ]) {
    if (!KANJI.test(before + after)) continue
    checked += 1
    if (kana) {
      const [kBefore, kAfter, ...kRest] = kana.split(BLANK)
      if (
        kAfter === undefined ||
        kRest.length ||
        !partAligns(before, kBefore) ||
        !partAligns(after, kAfter)
      )
        problems.push(
          `${at}: bacaan kana rumpang tidak selaras (${before}${BLANK}${after} vs ${kana})`,
        )
      continue
    }
    const { shown, expected } = reading(before, answer, after)
    // Kalimat utuh yang masih berkanji berarti ada kata yang tidak dikenal kamus saat jawabannya tampil dalam kana
    // (助け + あう dari 助け合う): daftarkan ejaan campurannya di kunci kamus pola_isian.json.
    if (shown !== expected)
      problems.push(
        `${at}: bacaan tampil ${shown}, seharusnya ${expected} (${before}【${answer}】${after})`,
      )
  }
  return { checked, problems }
}
