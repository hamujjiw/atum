// G47 (Pedoman): soal isian (L09) melatih pola yang diajarkan Paw itu. Mulai Paw `dari_paw`, setiap soal isian harus
// bersumber dari satu baris tabel kurasi tools/content-generator/pola_isian.json: kalimat Paw dengan bagian pola ditutup,
// kunci pola, dan tiga pengecoh yang membuat kalimat salah. Pemeriksa ini memeriksa dua hal:
//  1. Baris tabel: kalimatnya kalimat Paw untuk pola itu, jawaban dan pengecoh pendek dan berbeda, pengecoh tidak
//     membentuk kalimat Paw lain, jawaban partikel dasar hanya untuk pola yang memang berpusat pada partikel itu.
//  2. Soal di paw-*.json: tiap soal isian cocok dengan barisnya (kalimat, kunci pola, pilihan) dan tidak keluar dari baris.
//  3. Muat di layar: kalimat dengan tiap pilihan (dan rumpang kosong) tidak lebih dari dua baris di HP 360 px dengan
//     bacaan penuh, supaya soal dan lembar umpan balik muat tanpa gulir (CLAUDE.md aturan 9). Pilihan panjang bisa
//     menambah baris saat diketuk, dan bagian sebelum rumpang yang patah menaruh rumpang di baris baru.
// Tidak ada pengecualian: satu soal isian di luar tabel sudah menggagalkan check:content.
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'
import { loadPaws } from './check-g44.mjs'

const MARK = /【([^】|]+)(?:\|([^】]+))?】/u
/** Partikel dasar (setara N5): jawaban isian hanya boleh satu bila judul polanya memuat partikel itu. */
export const BASIC = new Set([...'はがをにでとのもへやか', 'から', 'まで', 'より'])
/**
 * Tanda baris, keduanya hanya untuk soal Paw (tidak masuk Latihan soal): 'arti' (pengecoh benar secara tata bahasa,
 * hanya salah menurut arti yang ditampilkan Paw) dan 'paw' (jawabannya partikel dasar yang memang inti pola).
 */
const FLAGS = new Set(['arti', 'paw'])
const MIN_LENGTH = 1
const MAX_LENGTH = 8
export const PAW_CHOICES = 3
export const WRONG_PER_ROW = 3

const pawNumber = (id) => Number(id.replace('paw-', ''))
const length = (text) => [...text].length

export function loadTable() {
  const data = JSON.parse(
    readFileSync(new URL('../tools/content-generator/pola_isian.json', import.meta.url), 'utf8'),
  )
  const rows = []
  const bad = []
  for (const [index, row] of data.baris.entries()) {
    const [paw, key, marked, wrong, flags = []] = row
    const found = typeof marked === 'string' ? MARK.exec(marked) : null
    if (
      row.length < 4 ||
      row.length > 5 ||
      !Array.isArray(flags) ||
      flags.some((flag) => !FLAGS.has(flag)) ||
      !Number.isInteger(paw) ||
      typeof key !== 'string' ||
      !found ||
      !Array.isArray(wrong)
    ) {
      bad.push(
        `baris ${index + 1}: bentuknya harus [Paw, kunci, kalimat dengan satu 【jawaban】, pengecoh, tanda (boleh kosong)]`,
      )
      continue
    }
    const before = marked.slice(0, found.index)
    const after = marked.slice(found.index + found[0].length)
    rows.push({
      at: `baris ${index + 1} (Paw ${paw} ${key})`,
      paw,
      key,
      before,
      after,
      written: found[1],
      shown: found[2] ?? found[1],
      wrong,
      flags: new Set(flags),
      sentence: before + found[1] + after,
    })
  }
  return { fromPaw: data.dari_paw, rows, bad }
}

/** Kalimat tiap Paw, ke kunci pola yang dilatihnya: latihan susun dan isi, kalimat dengar dan baca, contoh pola. */
function collect(node, sentences, trained) {
  if (Array.isArray(node)) {
    for (const value of node) collect(value, sentences, trained)
    return
  }
  if (!node || typeof node !== 'object') return
  const add = (text, pattern) => {
    if (typeof text !== 'string' || !text) return
    sentences.add(text)
    const keys = trained.get(text) ?? new Set()
    if (pattern) keys.add(pattern)
    trained.set(text, keys)
  }
  if (node.kind === 'drill') {
    if (node.type === 'L02' || node.type === 'L03') add(node.jp, node.trains)
    else if (node.type === 'L09')
      add(node.before + node.choices[node.answer] + node.after, node.trains)
    else if (node.type === 'L06' && Array.isArray(node.tokens))
      add(node.tokens.join(''), node.trains)
  } else if (node.kind === 'listen' || node.kind === 'read') {
    for (const line of node.lines ?? []) add(line.jp, line.pattern)
  } else if (node.kind === 'write') {
    add(node.example, node.target)
  } else if (typeof node.jp === 'string' && node.pattern) {
    add(node.jp, node.pattern)
  }
  for (const value of Object.values(node)) collect(value, sentences, trained)
}

const MIN_WIDTH = 360
const MAX_LINES = 2
const FULL_READING = { romaji: true, furigana: true }
/** Lebar rumpang kosong (min-width) dan jarak kiri-kanannya, dari Exercises.module.css (.blank). */
const BLANK_WIDTH = 80
const BLANK_MARGIN = 8
const SLACK = 2

/**
 * Model tata letak murni kalimat isian (ChoiceExercise): sebelum rumpang dan sesudah rumpang adalah dua kotak
 * `inline-block` selebar kolom paling banyak, rumpang tidak boleh patah (`nowrap`). Bagian sebelum rumpang yang patah
 * jadi satu kotak penuh, jadi rumpang pindah ke baris baru. Ukuran huruf dihitung dari kalimat dengan jawabannya
 * (`useSentenceFit`), bacaan penuh (romaji dan furigana) di HP terkecil yang didukung. Dicocokkan dengan pengukuran di
 * browser (708 keadaan pada 375 dan 360 px): tidak pernah kurang menghitung baris, kadang lebih (10%).
 */
export async function loadFit() {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
    logLevel: 'error',
  })
  const layout = await server.ssrLoadModule('/src/domain/layoutScale.ts')
  const { groupsOfText } = await server.ssrLoadModule('/src/hooks/useLayoutScale.ts')
  await server.close()
  const room = layout.columnWidth(MIN_WIDTH)
  return function lines(before, choice, after, answer) {
    const { size } = layout.fitSentence(
      groupsOfText(before + answer + after),
      FULL_READING,
      room - 84,
    )
    const width = (text) => (text ? layout.lineWidth(groupsOfText(text), size, FULL_READING) : 0)
    const wrapped = (text) =>
      text ? layout.lineCount(groupsOfText(text), size, FULL_READING, room) : 0
    let count = 1
    let used = 0
    if (before) {
      if (width(before) <= room - SLACK) used = width(before)
      else {
        count += wrapped(before) - 1
        used = room
      }
    }
    const blank = (choice === null ? BLANK_WIDTH : width(choice)) + BLANK_MARGIN
    if (used + blank <= room - SLACK) used += blank
    else {
      count += 1
      used = blank
    }
    if (after) {
      if (used + width(after) <= room - SLACK) used += width(after)
      else {
        count += 1
        if (width(after) <= room - SLACK) used = width(after)
        else count += wrapped(after) - 1
      }
    }
    return count
  }
}

export function checkG47(fit) {
  const problems = []
  const { fromPaw, rows, bad } = loadTable()
  problems.push(...bad)
  const paws = loadPaws()
  const sentences = new Set()
  const trained = new Map()
  const patternOf = new Map()
  for (const paw of paws) {
    collect(paw.steps, sentences, trained)
    patternOf.set(pawNumber(paw.id), paw.patterns ?? {})
  }

  const seen = new Set()
  const byGap = new Map()
  for (const row of rows) {
    const { at, wrong } = row
    if (seen.has(row.sentence)) problems.push(`${at}: kalimat dobel di tabel`)
    seen.add(row.sentence)
    const gapKey = `${row.before}\u0000${row.after}`
    if (byGap.has(gapKey))
      problems.push(
        `${at}: rumpang sama dengan ${byGap.get(gapKey).at} (${row.before}＿${row.after})`,
      )
    byGap.set(gapKey, row)
    if (wrong.length !== WRONG_PER_ROW || new Set(wrong).size !== wrong.length)
      problems.push(`${at}: harus ada ${WRONG_PER_ROW} pengecoh yang berbeda`)
    for (const text of [row.written, row.shown, ...wrong])
      if (typeof text !== 'string' || length(text) < MIN_LENGTH || length(text) > MAX_LENGTH)
        problems.push(`${at}: "${text}" harus ${MIN_LENGTH} sampai ${MAX_LENGTH} huruf`)
    for (const text of wrong)
      if (text === row.shown || text === row.written)
        problems.push(`${at}: pengecoh ${text} sama dengan jawaban`)
    const pattern = patternOf.get(row.paw)?.[row.key]
    if (!pattern) problems.push(`${at}: Paw ${row.paw} tidak punya pola ${row.key}`)
    if (!sentences.has(row.sentence)) problems.push(`${at}: ${row.sentence} bukan kalimat Paw`)
    else if (!trained.get(row.sentence)?.has(row.key))
      problems.push(`${at}: ${row.sentence} tidak dipakai Paw untuk melatih ${row.key}`)
    // Pengecoh yang menghasilkan kalimat Paw berarti ada dua jawaban benar (G44).
    for (const text of wrong)
      if (sentences.has(row.before + text + row.after))
        problems.push(
          `${at}: ${row.before}${text}${row.after} adalah kalimat Paw (dua jawaban benar)`,
        )
    // Partikel dasar sebagai jawaban hanya sah untuk pola yang berpusat pada partikel itu (judul polanya memuatnya),
    // dan barisnya bertanda 'paw' supaya tidak masuk Latihan soal (partikel dasar setara N5, bukan soal N4 atau N3).
    if (BASIC.has(row.written)) {
      if (pattern && !(pattern.title ?? '').includes(row.written))
        problems.push(
          `${at}: jawaban ${row.written} partikel dasar yang bukan inti pola "${pattern.title}"`,
        )
      if (!row.flags.has('paw'))
        problems.push(`${at}: jawaban ${row.written} partikel dasar, barisnya harus bertanda 'paw'`)
    } else if (row.flags.has('paw'))
      problems.push(`${at}: tanda 'paw' hanya untuk jawaban partikel dasar`)
    // Muat di layar: rumpang kosong dan tiap pilihan (jawaban dan pengecoh) tidak lebih dari dua baris.
    if (fit) {
      const long = [null, row.shown, ...wrong].filter(
        (choice) => fit(row.before, choice, row.after, row.shown) > MAX_LINES,
      )
      if (long.length)
        problems.push(
          `${at}: ${row.before}＿${row.after} lebih dari ${MAX_LINES} baris di layar ${MIN_WIDTH} px dengan ${long
            .map((choice) => choice ?? 'rumpang kosong')
            .join(', ')}; pilih pengecoh yang lebih pendek`,
        )
    }
  }

  let checked = 0
  let legacy = 0
  for (const paw of paws) {
    const n = pawNumber(paw.id)
    for (const step of paw.steps)
      for (const exercise of step.exercises) {
        if (exercise.kind !== 'drill' || exercise.type !== 'L09') continue
        if (n < fromPaw) {
          legacy += 1
          continue
        }
        checked += 1
        const at = `${paw.id} ${step.key} ${exercise.key}`
        const row = byGap.get(`${exercise.before}\u0000${exercise.after}`)
        if (!row) {
          problems.push(
            `${at}: soal isian tanpa baris di tabel (${exercise.before}＿${exercise.after})`,
          )
          continue
        }
        if (exercise.trains !== row.key)
          problems.push(`${at}: melatih ${exercise.trains}, barisnya ${row.key}`)
        const choices = exercise.choices ?? []
        if (choices.length !== PAW_CHOICES || new Set(choices).size !== choices.length)
          problems.push(`${at}: soal isian harus punya ${PAW_CHOICES} pilihan yang berbeda`)
        if (choices[exercise.answer] !== row.shown)
          problems.push(`${at}: jawaban ${choices[exercise.answer]}, barisnya ${row.shown}`)
        for (const [i, choice] of choices.entries())
          if (i !== exercise.answer && !row.wrong.includes(choice))
            problems.push(`${at}: pengecoh ${choice} tidak ada di baris tabel`)
      }
  }
  return { problems, checked, legacy, fromPaw, rows: rows.length }
}
