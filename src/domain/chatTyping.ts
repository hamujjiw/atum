import { hasKanji } from './hints'
import { katakanaToHiragana, restoreSpelling } from './romaji'

/** Hasil koreksi balasan yang diketik: tidak ada benar atau salah, hanya seberapa dekat. */
export type ReplyLevel = 'exact' | 'almost' | 'far'

export interface ReplyMark {
  char: string
  /** Huruf ini ada di balasan contoh pada urutan yang sama. */
  ok: boolean
}

export interface ReplyGrade {
  level: ReplyLevel
  /** Ketikan pengguna tanpa tanda baca, tiap huruf ditandai cocok atau tidak. */
  marks: ReplyMark[]
  /** Jumlah huruf yang harus diubah supaya sama dengan contohnya. */
  gap: number
}

const DROP = /[\s\u3000。、，．,.!?！？「」…]/u
const SOUND: Record<string, string> = { は: 'わ', へ: 'え', を: 'お' }
const VOWEL_KANA: Record<string, string> = { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' }

/**
 * Huruf yang dibandingkan, berpasangan dengan huruf aslinya untuk ditampilkan. Tanda baca dan spasi dibuang,
 * katakana jadi hiragana, partikel は へ を disamakan dengan bunyinya, dan ー disamakan dengan vokalnya.
 */
function foldPairs(text: string): { shown: string; folded: string }[] {
  const pairs: { shown: string; folded: string }[] = []
  for (const shown of text.normalize('NFKC')) {
    if (DROP.test(shown)) continue
    const kana = katakanaToHiragana(shown)
    const before = pairs.at(-1)?.folded ?? ''
    const vowel = kana === 'ー' ? vowelOf(before) : undefined
    const folded = kana === 'ー' ? (vowel ? (VOWEL_KANA[vowel] ?? '') : '') : (SOUND[kana] ?? kana)
    pairs.push({ shown, folded })
  }
  return pairs
}

/** Bacaan yang sudah dilipat, untuk dibandingkan. */
function foldReply(text: string): string {
  return foldPairs(text)
    .map((pair) => pair.folded)
    .join('')
}

const ROWS: [string, string][] = [
  ['a', 'あかさたなはまやらわがざだばぱぁゃ'],
  ['i', 'いきしちにひみりぎじぢびぴぃ'],
  ['u', 'うくすつぬふむゆるぐずづぶぷぅゅ'],
  ['e', 'えけせてねへめれげぜでべぺぇ'],
  ['o', 'おこそとのほもよろをごぞどぼぽぉょ'],
]

function vowelOf(kana: string): string | undefined {
  return ROWS.find(([, row]) => row.includes(kana))?.[0]
}

/** Urutan huruf terpanjang yang sama di kedua teks, untuk menandai huruf ketikan yang meleset. */
function common(a: string[], b: string[]): boolean[] {
  const table = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i -= 1)
    for (let j = b.length - 1; j >= 0; j -= 1)
      table[i]![j] =
        a[i] === b[j] ? table[i + 1]![j + 1]! + 1 : Math.max(table[i + 1]![j]!, table[i]![j + 1]!)
  const kept = new Array<boolean>(a.length).fill(false)
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      kept[i] = true
      i += 1
      j += 1
    } else if (table[i + 1]![j]! >= table[i]![j + 1]!) i += 1
    else j += 1
  }
  return kept
}

function distance(a: string[], b: string[]): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i]
    for (let j = 1; j <= b.length; j += 1)
      row[j] = Math.min(
        previous[j]! + 1,
        row[j - 1]! + 1,
        previous[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
    previous = row
  }
  return previous[b.length]!
}

/**
 * Membandingkan ketikan (sudah jadi kana) dengan bacaan balasan contoh. Sama persis: pas. Beda sedikit
 * (sekitar sepertiga huruf): hampir benar. Selebihnya pengguna cukup diberi contoh cara bilangnya.
 */
function gradeReply(typed: string, reading: string): ReplyGrade {
  const pairs = foldPairs(typed)
  const mine = pairs.map((pair) => pair.folded)
  const model = [...foldReply(reading)]
  const kept = common(mine, model)
  const marks = pairs.map((pair, index) => ({ char: pair.shown, ok: kept[index] ?? false }))
  const gap = distance(mine, model)
  if (gap === 0) return { level: 'exact', marks, gap }
  const level = gap <= Math.max(1, Math.floor(model.length / 3)) ? 'almost' : 'far'
  return { level, marks, gap }
}

/**
 * Membandingkan ketikan dengan beberapa balasan yang sama wajarnya (contoh utama lebih dulu) dan memakai yang
 * paling dekat, beserta teks contoh itu untuk ditampilkan.
 */
function gradeModel(typed: string, { text, reading }: { text: string; reading: string }) {
  const byReading = gradeReply(typed, reading)
  // Jangan bandingkan ketikan kana murni ke teks berkanji: 1 kanji mewakili 2-4 kana sehingga jarak edit
  // menyusut palsu dan menaikkan jawaban salah/terpotong dari `far` menjadi `almost`.
  if (!text || text === reading || !hasKanji(typed)) return byReading
  const byText = gradeReply(typed, text)
  return byText.gap < byReading.gap ? byText : byReading
}

export function gradeClosest(
  reply: string,
  models: readonly { text: string; reading: string }[],
): ReplyGrade & { model: string } {
  const typed = restoreSpelling(reply, (text) =>
    models.some((entry) => gradeModel(text, entry).gap === 0),
  )
  let best: (ReplyGrade & { model: string }) | undefined
  for (const entry of models) {
    const grade = gradeModel(typed, entry)
    if (!best || grade.gap < best.gap) best = { ...grade, model: entry.text }
  }
  const [first] = models
  if (!best || !first) throw new Error('gradeClosest butuh paling tidak satu contoh')
  // Ketikan yang jauh dari semuanya diberi contoh utama.
  return best.level === 'far' ? { ...gradeModel(typed, first), model: first.text } : best
}
