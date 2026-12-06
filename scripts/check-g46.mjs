// G46 (Pedoman): soal rapi dan konsisten. Butir 1 sampai 5 diperiksa di konten; butir 6 (tampilan) di
// tests/e2e/soal-rapi.spec.ts.
import { loadPaws } from './check-g44.mjs'

export const RATIO = 1.5
export const MAX_CHOICE = 60

const JP_END = /[。？！]$/u
const LATIN_END = /[.?!]["”)]?$/u
const SPACING = /\s{2}|\s[.,?!;:]|^\s|\s$/u
/** Kalimat Jepang (berpredikat), bukan kata atau frasa. */
const isSentence = (jp) =>
  letters(jp) >= 6 &&
  /(です|ます|ました|ません|でした|ましょう|ください|だ|た|か|よ|ね|る|い)[。？！]?$/u.test(jp)
const letters = (text) => [...text.replace(/\s+/gu, '')].length

/** Kalimat terjemahan: huruf kapital di awal (boleh diawali tanda kutip) dan tanda akhir. */
function sentenceProblems(text) {
  const out = []
  if (!/^["“(]?[A-ZÀ-Ý0-9]/u.test(text)) out.push('tanpa huruf kapital di awal')
  if (!LATIN_END.test(text)) out.push('tanpa tanda akhir')
  if (SPACING.test(text)) out.push('spasi berantakan')
  return out
}

/** Soal pilih kalimat: [{ key, paw, kind, choices: string[][] (per pilihan, per kalimat), jp: string[] }]. */
function sentenceChoices(paw) {
  const out = []
  for (const step of paw.steps)
    for (const q of step.exercises) {
      const where = { paw: paw.id, step: step.key, key: q.key ?? `${q.kind}:${q.type}` }
      if (q.kind === 'read' || q.kind === 'listen')
        out.push({
          ...where,
          lang: 'latin',
          lines: q.lines.map((line) => line.jp),
          choices: q.choices.map((choice) => choice.map((line) => line.meaning)),
        })
      // Pilihan kata (kamu, guru, つきあたり) bukan soal kalimat: G46 hanya untuk soal pilih kalimat.
      else if (
        q.kind === 'drill' &&
        q.type === 'L03' &&
        typeof q.choices?.[0] === 'object' &&
        isSentence(q.jp)
      )
        out.push({ ...where, lang: 'latin', lines: [q.jp], choices: q.choices.map((c) => [c]) })
      else if (
        q.kind === 'drill' &&
        q.type === 'L04' &&
        typeof q.choices?.[0] === 'string' &&
        q.choices.every(isSentence)
      )
        out.push({ ...where, lang: 'jp', lines: [], choices: q.choices.map((c) => [c]) })
    }
  return out
}

export function checkG46(paws = loadPaws()) {
  const found = []
  const add = (q, rule, detail) => found.push({ ...q, rule, detail })
  for (const paw of paws)
    for (const q of sentenceChoices(paw)) {
      for (const jp of q.lines) if (/\s/u.test(jp)) add(q, 5, `spasi di kalimat Jepang: ${jp}`)
      const shapes = new Set(q.choices.map((choice) => choice.length))
      if (shapes.size > 1) add(q, 3, `jumlah kalimat pilihan berbeda (${[...shapes].join(', ')})`)
      if (q.lang === 'jp') {
        for (const [choice] of q.choices)
          if (/\s/u.test(choice)) add(q, 5, `spasi di pilihan Jepang: ${choice}`)
        const sizes = q.choices.map(([choice]) => letters(choice))
        if (Math.max(...sizes) > RATIO * Math.min(...sizes))
          add(q, 3, `panjang pilihan timpang: ${q.choices.map(([c]) => c).join(' | ')}`)
        continue
      }
      for (const lang of ['id', 'en']) {
        const texts = q.choices.map((choice) => choice.map((meaning) => meaning?.[lang] ?? ''))
        for (const choice of texts)
          for (const text of choice) {
            if (!text) continue // Paw 1 dan 2: arti dibuat dari pola saat aplikasi berjalan.
            if (text.includes(' / ')) add(q, 1, `${lang} disambung " / ": ${text}`)
            for (const problem of sentenceProblems(text)) add(q, 2, `${lang} ${problem}: ${text}`)
            if (letters(text) > MAX_CHOICE)
              add(q, 4, `${lang} lebih dari ${MAX_CHOICE} huruf: ${text}`)
          }
        const sizes = texts.map((choice) => letters(choice.join(' ')))
        if (Math.max(...sizes) > RATIO * Math.min(...sizes))
          add(q, 3, `${lang} panjang pilihan timpang: ${texts.map((c) => c.join(' ')).join(' | ')}`)
      }
    }
  return found
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const found = checkG46()
  const byRule = {}
  for (const f of found) byRule[f.rule] = (byRule[f.rule] ?? 0) + 1
  const pawsHit = new Set(found.map((f) => f.paw))
  console.log(`G46: ${found.length} pelanggaran di ${pawsHit.size} Paw`, byRule)
  for (const f of found.slice(0, Number(process.env.LIMIT ?? 40)))
    console.log(`  [${f.rule}] ${f.paw} ${f.step} ${f.key}: ${f.detail}`)
}
