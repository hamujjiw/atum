import type { LetterUnit, WordLetters } from './readingLetters.ts'

/**
 * Tata letak teks Jepang di layar belajar (docs/Pedoman_Tata_Letak_Soal_atum.md, bagian 4 dan 4a). Semua ukuran
 * dihitung dari jumlah huruf dan lebar terhitung, bukan diukur di browser, jadi sama di semua HP dan bisa diuji.
 */

/** Token --jp-* untuk tiap ukuran skala. */
export const JP_TOKEN: Record<number, string> = {
  16: '--jp-xs',
  18: '--jp-sm',
  20: '--jp-base',
  22: '--jp-md',
  28: '--jp-lg',
  40: '--jp-xl',
  64: '--jp-hero',
}

export const SIZE_FLOOR = 16
export const LATIN_READING = 13
/** Jarak antarkata dan celah minimal romaji dengan romaji sebelahnya. */
export const WORD_GAP = 4
export const READING_GAP = 2

/** Jumlah huruf: kana dan kanji saja, tanpa tanda baca dan spasi (いらっしゃいませ = 8). */
export function letterCount(text: string): number {
  return [...text].filter((char) => /[ぁ-ゖァ-ヺー一-龯々〆]/.test(char)).length
}

export type FitKind = 'card' | 'list' | 'bank' | 'learn'

/** Ukuran dari ambang jumlah huruf (bagian 4); `desktop` untuk lebar ≥ 1024 px. */
export function sizeByCount(kind: FitKind, count: number, desktop: boolean): number {
  switch (kind) {
    case 'card':
      if (desktop) return count <= 7 ? 22 : count <= 9 ? 20 : 18
      return count <= 5 ? 22 : count === 6 ? 20 : count === 7 ? 18 : 16
    case 'list':
      if (desktop) return count <= 14 ? 22 : count <= 24 ? 20 : 18
      return count <= 10 ? 22 : count <= 14 ? 20 : count <= 20 ? 18 : 16
    case 'bank':
      if (desktop) return count <= 8 ? 22 : 20
      return count <= 6 ? 20 : 18
    case 'learn':
      return count <= 4 ? 40 : count <= 7 ? 28 : 22
  }
}

/**
 * Kalimat soal mode ujian (tanpa furigana, dipenggal per frasa): kalimat pendek 22, lebih dari 12 huruf 20, dan
 * lebih dari 24 huruf 18 di HP; di desktop 22 sampai 16 huruf, selebihnya 20.
 */
export function examTextSize(text: string, desktop: boolean): number {
  const count = letterCount(text)
  if (desktop) return count <= 16 ? 22 : 20
  return count <= 12 ? 22 : count <= 24 ? 20 : 18
}

/** Batas huruf pilihan Latin pendek di mode ujian: sampai sini memakai peran heading, selebihnya body. */
export const SHORT_LATIN_CHOICE = 24

/**
 * Ukuran pilihan jawaban mode ujian. Pilihan Jepang memakai skala --jp-* dari jumlah huruf terpanjang (ambang daftar
 * pilihan); pilihan Indonesia atau Inggris memakai peran teks Latin seperti pilihan di pemutar pelajaran: heading kalau
 * semuanya pendek (≤ 24 huruf), body kalau ada yang lebih panjang.
 */
export function examChoiceSize(
  choices: readonly string[],
  latin: boolean,
  desktop: boolean,
): { latin: true; role: 'heading' | 'body' } | { latin: false; size: number } {
  if (latin)
    return {
      latin: true,
      role: choices.every((choice) => [...choice].length <= SHORT_LATIN_CHOICE)
        ? 'heading'
        : 'body',
    }
  return {
    latin: false,
    size: sizeByCount('list', Math.max(0, ...choices.map(letterCount)), desktop),
  }
}

/** Lebar romaji satu satuan di Plus Jakarta Sans 13 px, ketebalan 600 (px per huruf). */
const NARROW = new Set('ijl')
const MID_NARROW = new Set('frt')
const WIDE = new Set('m')
const WIDER = new Set('w')

export function romajiWidth(romaji: string): number {
  let sum = 0
  for (const char of romaji.normalize('NFD').replace(/[̀-ͯ]/g, '')) {
    const em = NARROW.has(char)
      ? 0.3
      : MID_NARROW.has(char)
        ? 0.4
        : WIDE.has(char)
          ? 0.9
          : WIDER.has(char)
            ? 0.82
            : char === "'"
              ? 0.3
              : 0.6
    sum += em * LATIN_READING - 0.13
  }
  return sum
}

export interface Reading {
  romaji: boolean
  furigana: boolean
}

/** Lebar satu satuan: huruf Jepang selebar ukurannya, direnggangkan hanya sebanyak kelebihan bacaannya. */
export function unitWidth(unit: LetterUnit, size: number, reading: Reading): number {
  const base = [...unit.text].length * size
  if (unit.kind === 'space') return 0
  if (unit.kind === 'mark') return base
  if (reading.furigana && unit.kind === 'kanji' && unit.kana) {
    const rtSize = Math.max(11, size * 0.5)
    return Math.max(base, [...unit.kana].length * rtSize + READING_GAP)
  }
  if (reading.romaji && unit.romaji) return Math.max(base, romajiWidth(unit.romaji) + READING_GAP)
  return base
}

/** Kelompok yang tidak boleh patah: satu kata beserta tanda baca sesudahnya (tanda baca tidak pernah yatim). */
export function wordGroups(words: readonly WordLetters[]): LetterUnit[][] {
  const groups: LetterUnit[][] = []
  for (const word of words) {
    const units = word.units.filter((unit) => unit.kind !== 'space')
    if (units.length === 0) continue
    const markOnly = units.every((unit) => unit.kind === 'mark')
    const last = groups.at(-1)
    if (markOnly && last) last.push(...units)
    else groups.push(units)
  }
  return groups
}

export function groupWidth(group: readonly LetterUnit[], size: number, reading: Reading): number {
  return group.reduce((sum, unit) => sum + unitWidth(unit, size, reading), 0)
}

/** Lebar kalimat satu baris. */
export function lineWidth(
  groups: readonly (readonly LetterUnit[])[],
  size: number,
  reading: Reading,
): number {
  return (
    groups.reduce((sum, group) => sum + groupWidth(group, size, reading), 0) +
    Math.max(0, groups.length - 1) * WORD_GAP
  )
}

/** Cadangan 2 px untuk pembulatan subpiksel dan kerning positif font 1 em (mis. パ+ン di Noto Sans JP). */
const LINE_SLACK = 2

/** Jumlah baris terkecil kalau dipatah di antara kata dengan lebar `room` per baris. */
export function lineCount(
  groups: readonly (readonly LetterUnit[])[],
  size: number,
  reading: Reading,
  room: number,
): number {
  const limit = Math.max(1, room - LINE_SLACK)
  let lines = 1
  let used = 0
  for (const group of groups) {
    const width = groupWidth(group, size, reading)
    const next = used === 0 ? width : used + WORD_GAP + width
    if (used > 0 && next > limit) {
      lines += 1
      used = width
    } else used = next
    // Satu kata lebih lebar dari baris dipatah di batas huruf.
    while (used > limit) {
      lines += 1
      used -= limit
    }
  }
  return lines
}

/** Ukuran terbesar dari `sizes` (besar ke kecil) yang muat satu baris di `room`; kalau tidak ada, `undefined`. */
export function fitLine(
  groups: readonly (readonly LetterUnit[])[],
  sizes: readonly number[],
  reading: Reading,
  room: number,
): number | undefined {
  return sizes.find((size) => lineWidth(groups, size, reading) <= room - LINE_SLACK)
}

/** Ukuran satu teks: ambang jumlah hurufnya sendiri (bagian 4), lalu turun selama teks itu tidak muat di `room`. */
export function fitText(
  kind: FitKind,
  text: string,
  groups: readonly (readonly LetterUnit[])[],
  reading: Reading,
  room: number,
  desktop: boolean,
): number {
  let size = sizeByCount(kind, letterCount(text), desktop)
  const fits = (candidate: number) => {
    // Satu kata lebih lebar dari kartu boleh patah; yang diukur adalah kata terlebar kalau kalimat bisa patah.
    const widest = Math.max(0, ...groups.map((group) => groupWidth(group, candidate, reading)))
    return kind === 'card' || kind === 'bank'
      ? widest <= room
      : lineWidth(groups, candidate, reading) <= room || widest <= room
  }
  while (size > SIZE_FLOOR && !fits(size)) size -= 2
  return Math.max(SIZE_FLOOR, size)
}

/** Kolom soal: lebar layar dikurangi 2 × 18 px, maksimal 480 px; desktop (≥ 1024 px) 480 px. */
export function columnWidth(viewport: number): number {
  if (viewport >= 1024) return 480
  return Math.min(480, viewport) - 36
}

export const isDesktop = (viewport: number) => viewport >= 1024

/** Ruang teks di dalam kartu pilihan: 2 kolom (celah 10 px) atau 1 kolom, dikurangi padding dan garis. */
export function cardRoom(kind: 'card' | 'list', column: number): number {
  return kind === 'card' ? Math.floor((column - 10) / 2) - 16 - 4 : column - 32 - 4
}

export type TierLevel = 1 | 2 | 3 | 4 | 5

export interface SentenceTier {
  level: TierLevel
  /** Ukuran kucing pembicara. */
  cat: 96 | 64 | 40
  /** Ukuran huruf kalimat. */
  size: number
  /** Gelembung di samping kucing (tingkat 1 dan 2) atau baris kalimat selebar kolom (3 sampai 5). */
  bubble: boolean
  /** Tombol suara: di dalam kalimat (kiri) atau di kanan baris judul (4 dan 5). */
  buttonAt: 'inline' | 'header'
  /** Jumlah baris kalimat. */
  lines: number
  /** Ruang kalimat tingkat ini. */
  room: number
}

const TIERS: {
  level: Exclude<TierLevel, 5>
  cat: 96 | 64 | 40
  sizes: number[]
}[] = [
  { level: 1, cat: 96, sizes: [22, 20] },
  { level: 2, cat: 64, sizes: [22, 20, 18] },
  { level: 3, cat: 40, sizes: [22, 20, 18] },
  { level: 4, cat: 40, sizes: [22, 20, 18, 16] },
]

const BUTTON_ROOM = 52

/** Ruang kalimat tiap tingkat: kolom dikurangi kucing, celah 6 px, padding gelembung 32 px, dan tombol suara 52 px. */
export function tierRoom(level: TierLevel, column: number, button: boolean): number {
  const voice = button ? BUTTON_ROOM : 0
  switch (level) {
    case 1:
      return column - 96 - 6 - 32 - voice
    case 2:
      return column - 64 - 6 - 32 - voice
    case 3:
      return column - voice
    default:
      return column
  }
}

/**
 * Tingkat pertama (kucing besar ke kecil) yang membuat kalimat muat satu baris; kalau tidak ada, tingkat 5:
 * 18 px dipatah di antara kata. `button` false untuk kalimat tanpa tombol suara (isian L09).
 */
export function sentenceTier(
  groups: readonly (readonly LetterUnit[])[],
  reading: Reading,
  column: number,
  button = true,
): SentenceTier {
  for (const tier of TIERS) {
    const room = tierRoom(tier.level, column, button)
    const size = fitLine(groups, tier.sizes, reading, room)
    if (size !== undefined)
      return {
        level: tier.level,
        cat: tier.cat,
        size,
        bubble: tier.level <= 2,
        buttonAt: tier.level === 4 ? 'header' : 'inline',
        lines: 1,
        room,
      }
  }
  // Kalimat berbaris-baris yang menampilkan furigana: tiap baris bertambah satu baris bacaan, jadi hurufnya turun ke
  // batas bawah supaya tinggi kalimat tidak mendorong soal keluar layar (375 x 660). Kalimat tanpa furigana tetap 18.
  const size = showsFurigana(groups, reading) ? SIZE_FLOOR : 18
  return {
    level: 5,
    cat: 40,
    size,
    bubble: false,
    buttonAt: 'header',
    lines: lineCount(groups, size, reading, column),
    room: column,
  }
}

/** Teks ini menampilkan furigana: ada kanji berbacaan dan furigana menyala (romaji mengganti furigana). */
export function showsFurigana(
  groups: readonly (readonly LetterUnit[])[],
  reading: Reading,
): boolean {
  return (
    reading.furigana &&
    !reading.romaji &&
    groups.some((group) => group.some((unit) => unit.kind === 'kanji' && Boolean(unit.kana)))
  )
}

/** Satu baris kalimat dengan ruang tertentu (jawaban umpan balik, isian, contoh di kartu belajar). */
export function fitSentence(
  groups: readonly (readonly LetterUnit[])[],
  reading: Reading,
  room: number,
  sizes: readonly number[] = [22, 20, 18, 16],
): { size: number; lines: number } {
  const size = fitLine(groups, sizes, reading, room)
  if (size !== undefined) return { size, lines: 1 }
  const last = Math.max(SIZE_FLOOR, sizes.at(-1) ?? SIZE_FLOOR)
  return { size: last, lines: lineCount(groups, last, reading, room) }
}

/** Kapital hanya untuk nama diri; kata lain di ubin ditulis huruf kecil supaya kata pertama tidak bocor. */
export function tileCase(token: string, names: ReadonlySet<string>): string {
  return names.has(bare(token)) ? token : token.charAt(0).toLowerCase() + token.slice(1)
}

/** Huruf kapital pertama untuk kata pertama di garis jawaban. */
export const capitalFirst = (token: string) => token.charAt(0).toUpperCase() + token.slice(1)

/** Nama diri dan kata yang selalu berkapital di Indonesia (Anda, nama hari dan bulan, tempat, nama orang). */
const NAMES = new Set([
  'Jepang',
  'Indonesia',
  'Inggris',
  'Tanaka',
  'Yamada',
  'Rina',
  'Sakura',
  'Kim',
  'Okayama',
  'Hiroshima',
  'Kurashiki',
  'Kobe',
  'Kibidango',
  'Rokko',
  'Tokyo',
  'Fuji',
  'Gunung',
  'Pecinan',
  'Anda',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
])

/** Sebutan yang berkapital hanya kalau langsung disusul nama orang (Pak Tanaka, Mbak Rina). */
const TITLES = new Set(['Pak', 'Bu', 'Mbak', 'Mas', 'Bapak', 'Ibu', 'Guru'])

/** Kata berkapital yang sah di ubin: nama diri, sebutan, dan singkatan. */
export const isCapitalWord = (token: string) =>
  NAMES.has(bare(token)) || TITLES.has(bare(token)) || isAcronym(bare(token))

const bare = (token: string) => token.replace(/[.,?!]+$/u, '')
const isAcronym = (token: string) => /^[A-Z]{2,}(-\w+)?$/.test(token)

/**
 * Nama diri di satu soal susun kalimat: kata di daftar nama, singkatan (HP, TV-nya), dan sebutan yang disusul nama.
 * Kata lain ditampilkan huruf kecil di ubin; kapital di awal kalimat dikembalikan saat dirakit di garis jawaban.
 */
export function properNames(
  answer: readonly string[],
  distractors: readonly string[] = [],
): Set<string> {
  const names = new Set<string>()
  const known = (token: string) => NAMES.has(token) || isAcronym(token)
  for (const token of [...answer, ...distractors].map(bare)) if (known(token)) names.add(token)
  answer.forEach((token, index) => {
    const next = answer[index + 1]
    if (TITLES.has(bare(token)) && next !== undefined && known(bare(next))) names.add(bare(token))
  })
  return names
}

/** Tanda baca akhir yang hanya dimiliki satu ubin Jepang (membocorkan ubin terakhir): dipindah ke garis jawaban. */
export function trailingMark(tokens: readonly string[]): { index: number; mark: string } | null {
  const ends = tokens
    .map((token, index) => ({ index, mark: /[。？！]+$/u.exec(token)?.[0] ?? '' }))
    .filter((entry) => entry.mark)
  const only = ends.length === 1 ? ends[0] : undefined
  return only ?? null
}
