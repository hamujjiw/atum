// Latihan soal JLPT N5, N4, dan N3 (content/latsol-*.json, dibuat tools/content-generator/latsol.py): ukuran bank, bentuk
// soal, Paw sumber, penjelasan Indonesia beserta terjemahan Inggrisnya, dan G44 (pengecoh mirip, tidak ada dua jawaban
// benar). Tata bahasa N4 dan N3 soal pola, bukan isian partikel dasar: empat pilihan, jawaban bukan partikel dasar,
// kalimat jawabannya kalimat Paw dan kalimat dengan tiap pengecoh bukan kalimat Paw. Mengembalikan daftar galat.
import { existsSync, readFileSync } from 'node:fs'

const LEVELS = { N5: [1, 48], N4: [49, 96], N3: [97, 168], N2: [169, 264] }
const KINDS = {
  kosakata: ['baca', 'tulis', 'pilih'],
  tatabahasa: ['pilih'],
  membaca: ['bacaArti'],
  mendengar: ['dengarArti'],
}
const MIN_POOL = 40
const BLANK = '（　）'
const JAPANESE = /[぀-ヿ一-鿿]/
const KANJI = /[一-鿿々]/
const KANA_ONLY = /^[ぁ-ゖー]+$/
const trailingKana = (text) => text.match(/[ぁ-ゖー]*$/)[0]
// Level yang tata bahasanya soal pola (latsol_pola.py): empat pilihan, jawaban bukan partikel dasar.
const POLA_LEVELS = new Set(['N5', 'N4', 'N3', 'N2'])
const POLA_CHOICES = 4
const BASIC_PARTICLES = new Set([...'はがをにでとのもへやか', ...['から', 'まで', 'より']])

const shapeOf = (q) => `${q.kind}|${q.text}|${q.audio?.[0]?.jp ?? ''}|${q.mark ?? ''}`
const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'))

// Semua kalimat Paw (latihan susun dan isi, kalimat dengar dan baca, contoh tulis), untuk memeriksa soal pola.
function collectSentences(node, found) {
  if (Array.isArray(node)) {
    for (const value of node) collectSentences(value, found)
    return
  }
  if (!node || typeof node !== 'object') return
  if (node.kind === 'drill') {
    if (node.type === 'L02' || node.type === 'L03') found.add(node.jp)
    else if (node.type === 'L09') found.add(node.before + node.choices[node.answer] + node.after)
    else if (node.type === 'L06' && Array.isArray(node.tokens)) found.add(node.tokens.join(''))
  } else if (node.kind === 'listen' || node.kind === 'read') {
    for (const line of node.lines ?? []) if (line.jp) found.add(line.jp)
  } else if (node.kind === 'write' && node.example) found.add(node.example)
  for (const value of Object.values(node)) collectSentences(value, found)
}

// Soal pola N4 dan N3: kurung diisi pola yang diajarkan Paw level itu. Kalimat dengan jawabannya harus kalimat Paw
// (jawaban boleh berbentuk kana dari tulisan kanjinya), dan kalimat dengan tiap pengecoh tidak boleh ada di Paw (G44:
// hanya satu jawaban benar).
function polaProblems(q, at, sentences, readingsOf, spellingsOf, [first, last]) {
  const problems = []
  const answer = q.choices?.[q.answer]
  if (q.choices?.length !== POLA_CHOICES)
    problems.push(
      `${at}: soal pola ${POLA_CHOICES} pilihan seperti JLPT, bukan ${q.choices?.length}`,
    )
  if (BASIC_PARTICLES.has(answer))
    problems.push(`${at}: jawaban ${answer} partikel dasar, bukan soal pola`)
  if (q.paws?.length !== 1 || q.paws[0] < first || q.paws[0] > last)
    problems.push(`${at}: pola harus dikenalkan Paw ${first} sampai ${last}`)
  const [before = '', after = ''] = q.text.split(BLANK)
  const fits = [...sentences].filter(
    (sentence) =>
      sentence.length > before.length + after.length &&
      sentence.startsWith(before) &&
      sentence.endsWith(after),
  )
  // Pola yang di Paw bertulisan kanji (最中に, 向け, 合う) dipilihkan dalam kana supaya tulisannya tidak membocorkan
  // jawaban: jawaban kana dengan okurigana yang sama. Bacaannya ditulis tangan di latsol_pola.py.
  const same = (written) =>
    written === answer ||
    readingsOf.get(written)?.has(answer) ||
    spellingsOf.get(answer)?.has(written) ||
    (KANJI.test(written) && KANA_ONLY.test(answer) && answer.endsWith(trailingKana(written)))
  if (!fits.some((sentence) => same(sentence.slice(before.length, sentence.length - after.length))))
    problems.push(`${at}: kalimat dengan jawaban ${answer} bukan kalimat Paw`)
  for (const choice of q.choices ?? []) {
    if (choice === answer) continue
    if (choice.startsWith(answer) || answer.startsWith(choice))
      problems.push(`${at}: pengecoh ${choice} berimpit dengan jawaban ${answer} (G44)`)
    if (sentences.has(before + choice + after))
      problems.push(`${at}: pengecoh ${choice} membuat kalimat yang ada di Paw (G44)`)
  }
  return problems
}

export function checkLatsol() {
  const problems = []
  const english = read('content/i18n/en.json')
  // Ejaan dan bacaan kata yang dikenal atum: pengecoh baca atau tulis tidak boleh ikut benar.
  const readingsOf = new Map()
  const spellingsOf = new Map()
  const know = (spelling, reading) => {
    if (!reading || spelling === reading) return
    readingsOf.set(spelling, (readingsOf.get(spelling) ?? new Set()).add(reading))
    spellingsOf.set(reading, (spellingsOf.get(reading) ?? new Set()).add(spelling))
  }
  for (const item of read('content/items.json')) know(item.jp, item.kana)
  const kotobaN3Words = new Set()
  if (existsSync(new URL('../content/kotoba-n3.json', import.meta.url))) {
    const kn3 = read('content/kotoba-n3.json')
    for (const theme of kn3.themes ?? []) {
      for (const word of theme.words ?? []) {
        know(word.jp, word.kana)
        kotobaN3Words.add(word.jp)
      }
    }
  }
  const sentences = new Set()
  for (let n = 1; n <= LEVELS.N2[1]; n += 1) {
    const paw = read(`content/paw-${String(n).padStart(2, '0')}.json`)
    for (const word of paw.words ?? [])
      for (const spelling of word.spellings ?? []) know(spelling, word.jp)
    collectSentences(paw.steps, sentences)
  }
  const levels = Object.entries(LEVELS)
  for (const [index, [level, [first, last]]] of levels.entries()) {
    const file = `content/latsol-${level.toLowerCase()}.json`
    if (!existsSync(new URL(`../${file}`, import.meta.url))) {
      problems.push(`${file} tidak ada; jalankan python3 tools/content-generator/build.py`)
      continue
    }
    const latsol = read(file)
    const ids = new Set()
    // Level yang lebih rendah: soal yang sama tidak boleh muncul lagi di level ini.
    const earlier = levels
      .slice(0, index)
      .map(([name]) => ({ name, pools: read(`content/latsol-${name.toLowerCase()}.json`).pools }))
    for (const [type, kinds] of Object.entries(KINDS)) {
      const pool = latsol.pools[type] ?? []
      if (pool.length < MIN_POOL)
        problems.push(`${file} ${type}: ${pool.length} soal, minimal ${MIN_POOL}`)
      const shapes = new Set()
      for (const q of pool) {
        const at = `${file} ${type} ${q.id}`
        if (ids.has(q.id)) problems.push(`${at}: id kembar`)
        ids.add(q.id)
        if (!kinds.includes(q.kind)) problems.push(`${at}: jenis ${q.kind} bukan untuk ${type}`)
        const shape = shapeOf(q)
        if (shapes.has(shape)) problems.push(`${at}: soal kembar di bank ${type}`)
        for (const { name, pools } of earlier)
          if (pools[type]?.some((other) => shapeOf(other) === shape))
            problems.push(`${at}: soal sama dengan Latihan soal ${name}`)
        shapes.add(shape)
        if (!Array.isArray(q.choices) || q.choices.length < 3 || q.choices.length > 4)
          problems.push(`${at}: pilihan harus 3 atau 4`)
        else if (new Set(q.choices).size !== q.choices.length)
          problems.push(`${at}: dua pilihan sama (G44)`)
        if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.choices?.length ?? 0))
          problems.push(`${at}: jawaban di luar pilihan`)
        // Paw sumber boleh Paw level sebelumnya (pola N5 yang dipakai kalimat N4), tetapi tidak melewati levelnya.
        if (!q.paws?.length || !q.paws.every((paw) => paw >= 1 && paw <= last))
          problems.push(`${at}: Paw sumber harus di Paw 1 sampai ${last}`)
        if (!q.why?.trim()) problems.push(`${at}: penjelasan kosong`)
        else if (!english[q.why]) problems.push(`${at}: penjelasan tanpa terjemahan Inggris`)
        if (q.native)
          for (const choice of q.choices ?? [])
            if (JAPANESE.test(choice)) problems.push(`${at}: pilihan arti berhuruf Jepang`)
            else if (!english[choice]) problems.push(`${at}: pilihan "${choice}" tanpa terjemahan`)
        if (q.mark && !q.text.includes(q.mark)) problems.push(`${at}: bagian bergaris tidak ada`)
        if (q.kind === 'pilih' && !q.text.includes(BLANK))
          problems.push(`${at}: kalimat isian tanpa kurung`)
        else if (type === 'tatabahasa' && q.kind === 'pilih' && POLA_LEVELS.has(level))
          problems.push(...polaProblems(q, at, sentences, readingsOf, spellingsOf, [first, last]))
        else if (type === 'kosakata' && q.kind === 'pilih') {
          if (q.choices?.length !== 4) problems.push(`${at}: soal isi kosakata harus 4 pilihan`)
          const ans = q.choices?.[q.answer]
          if (!kotobaN3Words.has(ans)) problems.push(`${at}: jawaban ${ans} bukan kata Kotoba N3`)
        }
        if (q.kind === 'dengarArti' && (q.text || !q.audio?.length))
          problems.push(`${at}: soal mendengar harus rekaman tanpa teks`)
        if (q.kind === 'bacaArti' && !q.text) problems.push(`${at}: soal membaca tanpa kalimat`)
        const answer = q.choices?.[q.answer]
        if (q.kind === 'baca') {
          const known = readingsOf.get(q.mark) ?? new Set()
          if (!known.has(answer)) problems.push(`${at}: jawaban bukan bacaan ${q.mark}`)
          for (const choice of q.choices)
            if (choice !== answer && known.has(choice))
              problems.push(`${at}: pengecoh ${choice} juga bacaan ${q.mark} (G44)`)
        }
        if (q.kind === 'tulis') {
          const known = spellingsOf.get(q.mark) ?? new Set()
          for (const choice of q.choices)
            if (choice !== answer && known.has(choice))
              problems.push(`${at}: pengecoh ${choice} juga tulisan ${q.mark} (G44)`)
        }
      }
    }
  }
  return problems
}
