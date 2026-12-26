// Latihan partikel (Ulangan > Pola): tiap baris content/partikel.json (dibuat tools/content-generator/partikel.py)
// harus kalimat Paw yang tercatat, punya rekaman, muat dua baris di 360 px, terbaca seperti kalimat utuhnya, dan
// pengecohnya tidak pernah partikel yang juga benar di kalimat itu.
import { readFileSync } from 'node:fs'
import { BASIC } from './check-g47.mjs'

const MAX_LINES = 2
/** Paling sedikit soal per partikel supaya latihan satu partikel tidak mengulang soal yang sama. */
const MIN_ROWS = 10

/** は sesudah kata tanya selalu salah; di tempat lain sering ikut benar, jadi hanya di sini boleh jadi pengecoh. */
const QUESTION_WORD = /(なに|何|だれ|どこ|どちら|どれ|何時|いつ)$/

/** Pasangan yang sama-sama benar: [jawaban, pengecoh, bagian sesudah rumpang yang membuatnya benar]. */
const BOTH_RIGHT = [
  ['は', 'が', /./],
  ['は', 'も', /./],
  ['は', 'と', /./],
  ['は', 'の', /./],
  ['が', 'も', /./],
  ['が', 'を', /すき|きらい|ほしい|分か|できま/],
  ['が', 'で', /います|あります/],
  ['を', 'も', /./],
  ['を', 'と', /./],
  ['を', 'で', /./],
  ['を', 'が', /./],
  ['に', 'へ', /行|来|帰|着|入|登|まが|座|あげ|電話/],
  ['に', 'から', /習|もら|行|来|帰|食|飲|寝|起|座/],
  ['に', 'と', /なり|会|行|習/],
  ['へ', 'に', /./],
  ['へ', 'まで', /./],
  ['へ', 'から', /./],
  ['で', 'と', /書|話|食|飲|勉強/],
  ['で', 'を', /歩|話|およ|降|走/],
  ['で', 'から', /./],
  ['で', 'に', /降|止ま|とま/],
  ['と', 'や', /./],
  ['と', 'が', /./],
  ['と', 'で', /食べ|行/],
  ['と', 'に', /会|話/],
  ['の', 'と', /./],
  ['の', 'な', /./],
  ['から', 'より', /./],
  ['から', 'に', /来|行|帰|休/],
  ['から', 'へ', /来|行|帰/],
  ['から', 'まで', /./],
  ['から', 'を', /出/],
]

const read = (name) => JSON.parse(readFileSync(new URL(`../content/${name}`, import.meta.url)))

/** Semua kalimat berarti satu Paw, dari kartu, soal baca dan dengar, dan soal susun. */
function sentencesOf(paw) {
  const found = new Map()
  const add = (jp, meaning) => {
    if (typeof jp === 'string' && meaning?.id && meaning.en)
      found.set(jp.replace(/。$/, ''), meaning)
  }
  for (const step of paw.steps) {
    for (const card of step.cards)
      for (const line of card.examples ?? []) add(line.jp, line.meaning)
    for (const exercise of step.exercises) {
      for (const line of exercise.lines ?? []) add(line.jp, line.meaning)
      if (exercise.kind === 'drill' && exercise.tokens)
        add(exercise.tokens.join(''), exercise.meaning)
    }
  }
  return found
}

export function checkParticles({ fit, reading, kanaOf, clips }) {
  const rows = read('partikel.json')
  const problems = []
  const paws = new Map()
  const seen = new Set()
  const counts = new Map()
  for (const { paw, particle, before, after, wrong, meaning } of rows) {
    const sentence = before + particle + after
    const at = `${paw} ${before}【${particle}】${after}`
    const bad = (text) => problems.push(`${at}: ${text}`)
    if (!paws.has(paw)) paws.set(paw, sentencesOf(read(`${paw}.json`)))
    if (!paws.get(paw).has(sentence)) bad('bukan kalimat Paw itu')
    if (!meaning?.id || !meaning.en) bad('artinya kosong')
    const id = `${particle}:${sentence}`
    if (seen.has(id)) bad('dobel')
    seen.add(id)
    counts.set(particle, (counts.get(particle) ?? 0) + 1)
    const choices = [particle, ...wrong]
    if (wrong.length !== 3 || new Set(choices).size !== 4) bad('harus tiga pengecoh yang berbeda')
    if (choices.some((choice) => !BASIC.has(choice))) bad('pilihan bukan partikel dasar')
    for (const [right, other, context] of BOTH_RIGHT)
      if (particle === right && wrong.includes(other) && context.test(after))
        bad(`pengecoh ${other} juga bisa benar`)
    if (wrong.includes('は') && !QUESTION_WORD.test(before)) bad('pengecoh は juga bisa benar')
    if (!clips[sentence] && !clips[kanaOf(sentence)]) bad('belum punya rekaman')
    if (
      Math.max(...[null, ...choices].map((choice) => fit(before, choice, after, particle))) >
      MAX_LINES
    )
      bad(`lebih dari ${MAX_LINES} baris di 360 px`)
    const { shown, expected } = reading(before, particle, after)
    if (shown !== expected) bad(`bacaan tampil ${shown}, seharusnya ${expected}`)
  }
  for (const [particle, count] of counts)
    if (count < MIN_ROWS) problems.push(`${particle}: baru ${count} soal, minimal ${MIN_ROWS}`)
  return { rows: rows.length, particles: counts.size, problems }
}
