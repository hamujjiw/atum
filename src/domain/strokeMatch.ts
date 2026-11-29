export interface Point {
  x: number
  y: number
}

const START_TOLERANCE = 18
const END_TOLERANCE = 22
const COVER_TOLERANCE = 11
const MIN_LENGTH_RATIO = 0.5

/** Goresan lebih pendek dari ini (titik dan coretan kecil) sulit digambar tepat, jadi dinilai lebih longgar. */
const SHORT_STROKE = 22
/** Kanji dengan banyak goresan: tiap goresan lebih kecil dan rapat, jadi sedikit lebih longgar juga. */
const BUSY_KANJI = 8

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

function distanceToSegment(p: Point, a: Point, b: Point) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const length = dx * dx + dy * dy
  const ratio =
    length === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / length))
  return distance(p, { x: a.x + ratio * dx, y: a.y + ratio * dy })
}

function distanceToLine(p: Point, line: Point[]) {
  if (line.length === 1 && line[0]) return distance(p, line[0])
  let best = Infinity
  for (let i = 1; i < line.length; i += 1) {
    const a = line[i - 1]
    const b = line[i]
    if (a && b) best = Math.min(best, distanceToSegment(p, a, b))
  }
  return best
}

const lineLength = (line: Point[]) =>
  line.reduce((sum, point, i) => (i === 0 ? 0 : sum + distance(line[i - 1] ?? point, point)), 0)

/**
 * Pengali toleransi: 1 untuk huruf biasa. Goresan pendek dan kanji yang ramai dinilai lebih longgar supaya
 * menulis kanji di layar HP tetap nyaman, tanpa menerima goresan yang jelas salah arah atau tempat.
 */
export function toleranceScale(strokeLength: number, strokeCount: number): number {
  let scale = 1
  if (strokeCount >= BUSY_KANJI) scale *= 1.15
  if (strokeLength < SHORT_STROKE) scale *= 1.35
  return scale
}

/**
 * Goresan diterima kalau mulai dan berakhir di tempat yang benar, panjangnya cukup, dan mengikuti jalurnya.
 * `samples` adalah titik-titik di sepanjang jalur contoh (dari awal ke akhir), `total` panjang jalurnya.
 */
export function matchesSamples(
  samples: Point[],
  total: number,
  drawn: Point[],
  strokeCount = 1,
): boolean {
  const first = drawn[0]
  const last = drawn.at(-1)
  const start = samples[0]
  const end = samples.at(-1)
  if (!first || !last || !start || !end) return false
  const scale = toleranceScale(total, strokeCount)
  if (distance(first, start) > START_TOLERANCE * scale) return false
  if (distance(last, end) > END_TOLERANCE * scale) return false
  const minLength = total < SHORT_STROKE ? total * 0.3 : total * MIN_LENGTH_RATIO
  if (lineLength(drawn) < minLength) return false
  const cover =
    samples.reduce((sum, point) => sum + distanceToLine(point, drawn), 0) / samples.length
  return cover <= COVER_TOLERANCE * scale
}

/**
 * Seberapa jauh goresan dari jalur contoh (0 berarti persis): ujung-ujung, cakupan, dan panjangnya, masing-masing
 * dibagi toleransinya, supaya goresan panjang tidak dianggap lebih pas dengan goresan pendek.
 */
function fitError(samples: Point[], total: number, drawn: Point[]) {
  const [first, last, start, end] = [drawn[0], drawn.at(-1), samples[0], samples.at(-1)]
  if (!first || !last || !start || !end || total <= 0) return Infinity
  const cover =
    samples.reduce((sum, point) => sum + distanceToLine(point, drawn), 0) / samples.length
  return (
    distance(first, start) / START_TOLERANCE +
    distance(last, end) / END_TOLERANCE +
    cover / COVER_TOLERANCE +
    Math.abs(Math.log(Math.max(1, lineLength(drawn)) / total))
  )
}

export interface StrokeSample {
  samples: Point[]
  total: number
}

/**
 * Menilai satu goresan terhadap goresan ke-`current`: `match` kalau cocok, `order` kalau ternyata cocok dengan
 * goresan yang seharusnya digambar nanti (urutannya keliru, bentuknya benar), `miss` kalau tidak cocok sama sekali.
 */
export function classifyStroke(
  strokes: StrokeSample[],
  current: number,
  drawn: Point[],
): 'match' | 'order' | 'miss' {
  const fits = (stroke: StrokeSample | undefined) =>
    !!stroke && matchesSamples(stroke.samples, stroke.total, drawn, strokes.length)
  if (fits(strokes[current])) return 'match'
  const later = strokes.slice(current + 1).filter(fits)
  if (later.length === 0) return 'miss'
  // Goresan sekarang yang digambar terbalik tetap meleset, kecuali goresan berikutnya lebih pas.
  const target = strokes[current]
  const reversed = [...drawn].reverse()
  if (target && matchesSamples(target.samples, target.total, reversed, strokes.length)) {
    const backward = fitError(target.samples, target.total, reversed)
    if (later.every((stroke) => fitError(stroke.samples, stroke.total, drawn) >= backward))
      return 'miss'
  }
  return 'order'
}
