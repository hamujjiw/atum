const IGNORED_MARKS = /[\s、,「」『』"“”]/gu
const SENTENCE_SEP = /[。.!！？?]+/gu

const INFLECTION = /[うくぐすつぬぶむるいばてでただ]$/u

/** Jarak edit dengan posisi huruf contoh yang tersentuh (sisipan dihitung di huruf sesudah dan sebelumnya). */
function editTrace(typed: string[], model: string[]): { distance: number; touched: Set<number> } {
  const rows = typed.length + 1
  const cols = model.length + 1
  const cost: number[][] = Array.from({ length: rows }, (_, i) =>
    Array.from({ length: cols }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  )
  for (let i = 1; i < rows; i += 1)
    for (let j = 1; j < cols; j += 1)
      cost[i]![j] = Math.min(
        cost[i - 1]![j]! + 1,
        cost[i]![j - 1]! + 1,
        cost[i - 1]![j - 1]! + (typed[i - 1] === model[j - 1] ? 0 : 1),
      )
  const touched = new Set<number>()
  let i = typed.length
  let j = model.length
  while (i > 0 || j > 0) {
    const here = cost[i]![j]!
    if (i > 0 && j > 0 && cost[i - 1]![j - 1]! + (typed[i - 1] === model[j - 1] ? 0 : 1) === here) {
      if (typed[i - 1] !== model[j - 1]) touched.add(j - 1)
      i -= 1
      j -= 1
    } else if (j > 0 && cost[i]![j - 1]! + 1 === here) {
      touched.add(j - 1)
      j -= 1
    } else {
      touched.add(Math.min(j, model.length - 1))
      if (j > 0) touched.add(j - 1)
      i -= 1
    }
  }
  return { distance: cost[typed.length]![model.length]!, touched }
}

/**
 * Hampir benar: jawaban hanya salah ketik di dalam kata isi soal (はこ jadi はご), bukan di partikel, bentuk kata
 * kerja, atau pola yang dilatih. Dibandingkan dengan contoh dalam kana; paling banyak 1 huruf (2 untuk kalimat
 * 10 huruf atau lebih), dan setiap huruf yang tersentuh harus berada di dalam bacaan salah satu kata soal.
 */
export function isNearMissWrite(
  example: string,
  typedText: string,
  readings: string[],
  /** Bacaan hiragana sebuah teks (kanji diganti bacaannya, katakana jadi hiragana). */
  hiragana: (text: string) => string,
): boolean {
  const flat = (text: string) => hiragana(text).replace(IGNORED_MARKS, '').replace(SENTENCE_SEP, '')
  const model = [...flat(example)]
  const typed = [...flat(typedText)]
  if (model.length < 4 || typed.length === 0) return false
  const { distance, touched } = editTrace(typed, model)
  if (distance === 0 || distance > (model.length >= 10 ? 2 : 1)) return false
  const joined = model.join('')
  const inside = new Set<number>()
  for (const reading of readings) {
    // Kata yang bentuknya berubah (kata kerja, sifat: たべれば, たべませんでした) dilewati, karena akhirannya sering
    // justru pola yang dilatih; salah ketik hanya dimaafkan di kata benda dan kata lain yang bentuknya tetap.
    const stem = hiragana(reading)
    if (stem.length < 2 || INFLECTION.test(stem)) continue
    for (let at = joined.indexOf(stem); at !== -1; at = joined.indexOf(stem, at + 1))
      for (let k = at; k < at + stem.length; k += 1) inside.add(k)
  }
  return [...touched].every((at) => inside.has(at))
}
