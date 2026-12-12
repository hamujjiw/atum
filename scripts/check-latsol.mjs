// Latihan soal JLPT N5, N4, dan N3 (content/latsol-*.json, dibuat tools/content-generator/latsol.py): ukuran bank, bentuk
// soal, Paw sumber, penjelasan Indonesia beserta terjemahan Inggrisnya, dan G44 (pengecoh mirip, tidak ada dua jawaban
// benar). Mengembalikan daftar galat.
import { existsSync, readFileSync } from 'node:fs'

const LEVELS = { N5: [1, 36], N4: [37, 84], N3: [85, 156] }
const KINDS = {
  kosakata: ['baca', 'tulis'],
  tatabahasa: ['pilih'],
  membaca: ['bacaArti'],
  mendengar: ['dengarArti'],
}
const MIN_POOL = 40
const BLANK = '（　）'
const JAPANESE = /[぀-ヿ一-鿿]/

const shapeOf = (q) => `${q.kind}|${q.text}|${q.audio?.[0]?.jp ?? ''}|${q.mark ?? ''}`
const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'))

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
  for (let n = 1; n <= LEVELS.N3[1]; n += 1)
    for (const word of read(`content/paw-${String(n).padStart(2, '0')}.json`).words ?? [])
      for (const spelling of word.spellings ?? []) know(spelling, word.jp)
  const levels = Object.entries(LEVELS)
  for (const [index, [level, [, last]]] of levels.entries()) {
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
          problems.push(`${at}: kalimat tata bahasa tanpa kurung`)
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
