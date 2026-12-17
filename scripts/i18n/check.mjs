// Memeriksa kamus terjemahan isi pelajaran: teks yang belum diterjemahkan, dan soal yang rusak setelah
// diterjemahkan (pilihan jadi kembar, urutan lain di bank kata memakai kata yang berbeda).
// Cara menerjemahkannya sama dengan src/services/local/contentLocale.ts.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { missingStrings } from './strings.mjs'

const JAPANESE = /[぀-ヿ一-鿿]/
const words = (sentence) => sentence.split(/\s+/).filter(Boolean)
const fold = (tokens) =>
  tokens
    .map((word) => word.toLowerCase())
    .sort()
    .join(' ')

export function checkLocale(locale, root = 'content') {
  const read = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'))
  const dictionary = read(join('i18n', `${locale}.json`))
  const tr = (text) => (Object.hasOwn(dictionary, text) ? dictionary[text] : text)
  const choice = (text) => (JAPANESE.test(text) ? text : tr(text))
  const problems = []

  const twins = (list, at, what) => {
    const seen = new Map()
    list.forEach((source) => {
      const text = choice(source)
      if (seen.has(text) && seen.get(text) !== source)
        problems.push(`${at}: ${what} "${seen.get(text)}" dan "${source}" sama-sama jadi "${text}"`)
      seen.set(text, source)
    })
  }

  function question(q, where) {
    const at = `${where} ${q.id}`
    switch (q.type) {
      case 'L06': {
        if (!q.prompt.jp || q.kana) return
        const [main, ...orders] = tr(q.tokens.join(' ')).split(' | ')
        for (const order of orders)
          if (fold(words(order)) !== fold(words(main)))
            problems.push(
              `${at}: urutan lain "${order}" tidak memakai kata yang sama dengan "${main}"`,
            )
        return
      }
      case 'L05':
        twins(
          q.pairs.map(([left]) => left),
          at,
          'pasangan',
        )
        twins(
          q.pairs.map(([, right]) => right),
          at,
          'pasangan',
        )
        return
      case 'L07':
      case 'L08':
      case 'L01':
        return
      default:
        twins(q.choices, at, 'pilihan')
    }
  }

  for (const file of readdirSync(join(root, 'units'))) {
    const unit = read(join('units', file))
    for (const lesson of unit.lessons)
      lesson.sessions.forEach((session, index) =>
        session.questions.forEach((q) => question(q, `${lesson.id}#${index + 1}`)),
      )
    for (const q of unit.test?.questions ?? []) question(q, `${unit.id} ulangan`)
  }
  for (const file of readdirSync(join(root, 'exams'))) {
    const exam = read(join('exams', file))
    exam.questions.forEach((q) => question(q, exam.id))
  }
  for (const file of readdirSync(root).filter((name) => /^tiket-.+\.json$/.test(name))) {
    const ticket = read(file)
    ticket.questions.forEach((q) => question(q, ticket.id))
  }
  for (const group of read('placement.json').kosakata)
    group.questions.forEach((q) => question(q, `penempatan ${group.unit}`))

  return { missing: missingStrings(locale, root), problems }
}
