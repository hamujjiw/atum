// G46 (Pedoman): soal rapi dan konsisten. Butir 1 sampai 5 diperiksa di konten; butir 6 (tampilan) di
// tests/e2e/soal-rapi.spec.ts.
import { loadPaws } from './check-g44.mjs'

export const RATIO = 1.5
export const MAX_CHOICE = 60

// Catatan register di akhir, misalnya "Siapa orangnya? (sopan)", boleh menyusul tanda akhir.
const LATIN_END = /[.?!]["”)]?(?: \([^()]+\))?$/u
const SPACING = /\s{2}|\s[.,?!;:]|^\s|\s$/u
const letters = (text) => [...text.replace(/\s+/gu, '')].length

/** Kalimat Jepang berpredikat sopan, bukan kata atau frasa. */
const PREDICATE = /(です|ます|ました|ません|でした|ましょう|ください|でしょう)[かよね]?[。？！]?$/u
// Kalimat bentuk biasa (くつをぬがない, ううん、こない): berpartikel atau berkoma dan berakhir predikat.
const PLAIN =
  /(る|う|く|ぐ|す|つ|ぬ|ぶ|む|た|だ|い|よう|ろう|こう|そう|ごう|ぼう|もう|とう|おう|ろ|れ|え|け|せ|て|め|べ|げ)[かよね]?[。？！]?$/u
const PARTICLE = /[をにへでがはもと、]/u
const isSentence = (jp) => PREDICATE.test(jp) || (PARTICLE.test(jp) && PLAIN.test(jp))
/** Bentuk pilihan Jepang: kalimat sopan, kalimat biasa, atau kata. Semua pilihan satu soal sebentuk. */
const formOf = (jp) => (PREDICATE.test(jp) ? 'sopan' : isSentence(jp) ? 'biasa' : 'kata')

/**
 * Soal L03 adalah soal kalimat kalau terjemahan jawabannya kalimat (berakhir tanda akhir). Gloss kata atau
 * frasa ("pelajar asing", "is made / produced") bukan kalimat walau kata Jepangnya berakhir い atau る.
 */
const CAPITAL = /^["“(]?[A-ZÀ-Ý0-9]/u
const isSentenceMeaning = (meaning) =>
  ['id', 'en'].every(
    (lang) => CAPITAL.test(meaning?.[lang] ?? '') && LATIN_END.test(meaning?.[lang] ?? ''),
  )

/** Kalimat terjemahan: huruf kapital di awal (boleh diawali tanda kutip) dan tanda akhir. */
function sentenceProblems(text) {
  const out = []
  if (!CAPITAL.test(text)) out.push('tanpa huruf kapital di awal')
  if (!LATIN_END.test(text)) out.push('tanpa tanda akhir')
  if (SPACING.test(text)) out.push('spasi berantakan')
  return out
}

/**
 * Soal pilih kalimat: { paw, step, key, lang, dialog, answer, lines: string[] (kalimat Jepang soal),
 * choices: (string | meaning)[][] (per pilihan, per kalimat) }.
 */
function sentenceChoices(paw) {
  const out = []
  for (const step of paw.steps)
    for (const q of step.exercises) {
      const where = {
        paw: paw.id,
        step: step.key,
        key: q.key ?? `${q.kind}:${q.type}`,
        answer: q.answer ?? 0,
      }
      if (q.kind === 'read' || q.kind === 'listen')
        out.push({
          ...where,
          lang: 'latin',
          // Soal dengan focus 'first' hanya menanyakan kalimat pertama: pilihannya satu kalimat, bukan dialog.
          dialog: q.lines.length > 1 && q.focus !== 'first',
          lines: q.lines.map((line) => line.jp),
          choices: q.choices.map((choice) => choice.map((line) => line.meaning)),
        })
      // Pilihan kata (kamu, guru, つきあたり, しょうちしました) bukan soal kalimat: G46 hanya untuk soal pilih
      // kalimat. Soal kalimat Jepang ditandai terjemahannya yang berupa kalimat atau pola yang dilatihnya (trains).
      else if (
        q.kind === 'drill' &&
        (q.type === 'L02' || q.type === 'L03') &&
        typeof q.choices?.[0] === 'object' &&
        isSentenceMeaning(q.choices[q.answer])
      )
        out.push({
          ...where,
          lang: 'latin',
          dialog: false,
          lines: [q.jp],
          choices: q.choices.map((c) => [c]),
        })
      else if (
        q.kind === 'drill' &&
        (q.type === 'L02' || q.type === 'L04') &&
        typeof q.choices?.[0] === 'string' &&
        (isSentenceMeaning(q.meaning) || 'trains' in q || 'choiceTrains' in q)
      )
        out.push({
          ...where,
          lang: 'jp',
          dialog: false,
          lines: [],
          choices: q.choices.map((c) => [c]),
        })
    }
  return out
}

/**
 * Butir 3. Soal dialog: pilihan terpanjang paling banyak RATIO kali yang terpendek. Soal satu kalimat:
 * jawaban tidak menonjol, yaitu tidak lebih dari RATIO kali pilihan lain terpanjang dan tidak kurang dari
 * 1/RATIO pilihan lain terpendek. Pilihan pendek ("Ya, ada." dan "Ya, saya makan.") wajar berbeda panjang
 * selama jawabannya tidak bisa ditebak dari panjangnya.
 */
function unbalanced(sizes, answer, dialog) {
  if (dialog) return Math.max(...sizes) > RATIO * Math.min(...sizes)
  const others = sizes.filter((_, i) => i !== answer)
  return sizes[answer] > RATIO * Math.max(...others) || RATIO * sizes[answer] < Math.min(...others)
}

export function checkG46(paws = loadPaws()) {
  const found = []
  const seen = new Set()
  const add = (q, rule, detail) => {
    const id = `${q.paw}|${q.step}|${q.key}|${rule}|${detail}`
    if (seen.has(id)) return
    seen.add(id)
    found.push({ paw: q.paw, step: q.step, key: q.key, rule, detail })
  }
  for (const paw of paws)
    for (const q of sentenceChoices(paw)) {
      for (const jp of q.lines) if (/\s/u.test(jp)) add(q, 5, `spasi di kalimat Jepang: ${jp}`)
      const shapes = new Set(q.choices.map((choice) => choice.length))
      if (shapes.size > 1) add(q, 3, `jumlah kalimat pilihan berbeda (${[...shapes].join(', ')})`)
      if (q.lang === 'jp') {
        for (const [choice] of q.choices) {
          if (/\s/u.test(choice)) add(q, 5, `spasi di pilihan Jepang: ${choice}`)
          if (formOf(choice) !== formOf(q.choices[q.answer][0]))
            add(q, 2, `bentuk pilihan beda (${formOf(choice)}): ${choice}`)
        }
        if (
          unbalanced(
            q.choices.map(([choice]) => letters(choice)),
            q.answer,
            false,
          )
        )
          add(q, 3, `jawaban menonjol karena panjangnya: ${q.choices.map(([c]) => c).join(' | ')}`)
        continue
      }
      for (const lang of ['id', 'en']) {
        const texts = q.choices.map((choice) => choice.map((meaning) => meaning?.[lang] ?? ''))
        if (texts.some((choice) => choice.some((text) => !text))) continue // Paw 1 dan 2: arti dari pola.
        for (const choice of texts)
          for (const text of choice) {
            if (text.includes(' / ')) add(q, 1, `${lang} disambung " / ": ${text}`)
            for (const problem of sentenceProblems(text)) add(q, 2, `${lang} ${problem}: ${text}`)
            if (letters(text) > MAX_CHOICE)
              add(q, 4, `${lang} lebih dari ${MAX_CHOICE} huruf: ${text}`)
          }
        if (
          unbalanced(
            texts.map((choice) => letters(choice.join(' '))),
            q.answer,
            q.dialog,
          )
        )
          add(
            q,
            3,
            `${lang} ${q.dialog ? 'panjang pilihan dialog timpang' : 'jawaban menonjol karena panjangnya'}: ${texts.map((c) => c.join(' ')).join(' | ')}`,
          )
      }
    }
  return found
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const found = checkG46()
  const byRule = {}
  for (const f of found) byRule[f.rule] = (byRule[f.rule] ?? 0) + 1
  const questions = new Set(found.map((f) => `${f.paw}|${f.step}|${f.key}`))
  console.log(`G46: ${found.length} temuan di ${questions.size} soal`, byRule)
  for (const f of found.slice(0, Number(process.env.LIMIT ?? 40)))
    console.log(`  [${f.rule}] ${f.paw} ${f.step} ${f.key}: ${f.detail}`)
}
