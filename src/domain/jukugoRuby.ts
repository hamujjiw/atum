/**
 * Perhitungan murni penjajaran jukugo ruby (JIS X 4051) tanpa ketergantungan DOM.
 * Setiap kanji dalam kelompok mendapat posisi bacaannya sendiri; bila bacaan bertumbukan di dalam kata,
 * kelompok bacaan digabung dengan pergeseran pusat maksimum terkecil (minimax) agar tetap dekat dengan kanjinya.
 */
export interface JukugoLayout {
  /** Posisi kiri tiap bacaan relatif terhadap tepi kiri base kanji (0). Nilai negatif = meluber ke kiri. */
  starts: number[]
  /** Posisi kanan tiap bacaan relatif terhadap tepi kiri base kanji. Nilai > totalBase = meluber ke kanan. */
  ends: number[]
  /** Kelebihan bacaan di sisi kiri base (>= 0). */
  overLeft: number
  /** Kelebihan bacaan di sisi kanan base (>= 0). */
  overRight: number
  /** Total lebar base kanji. */
  totalBase: number
}

interface Cluster {
  items: number[]
  width: number
  start: number
}

export function solveJukugoSpans(
  baseWidths: readonly number[],
  rubyWidths: readonly number[],
): JukugoLayout {
  const count = Math.min(baseWidths.length, rubyWidths.length)
  if (count === 0) return { starts: [], ends: [], overLeft: 0, overRight: 0, totalBase: 0 }

  const baseCenters: number[] = []
  let totalBase = 0
  for (let i = 0; i < count; i += 1) {
    const bw = baseWidths[i] ?? 0
    baseCenters.push(totalBase + bw / 2)
    totalBase += bw
  }

  const clusters: Cluster[] = []
  for (let i = 0; i < count; i += 1) {
    const rw = rubyWidths[i] ?? 0
    clusters.push({
      items: [i],
      width: rw,
      start: baseCenters[i]! - rw / 2,
    })
  }

  const placeMinimax = (items: number[]): number => {
    let cursor = 0
    let minShift = Infinity
    let maxShift = -Infinity
    for (const index of items) {
      const rw = rubyWidths[index] ?? 0
      const shift = baseCenters[index]! - (cursor + rw / 2)
      if (shift < minShift) minShift = shift
      if (shift > maxShift) maxShift = shift
      cursor += rw
    }
    return (minShift + maxShift) / 2
  }

  let idx = 0
  while (idx < clusters.length - 1) {
    const left = clusters[idx]!
    const right = clusters[idx + 1]!
    if (left.start + left.width > right.start + 0.01) {
      const mergedItems = [...left.items, ...right.items]
      const merged: Cluster = {
        items: mergedItems,
        width: left.width + right.width,
        start: placeMinimax(mergedItems),
      }
      clusters.splice(idx, 2, merged)
      if (idx > 0) idx -= 1
    } else {
      idx += 1
    }
  }

  const starts = new Array<number>(count).fill(0)
  const ends = new Array<number>(count).fill(0)
  for (const cluster of clusters) {
    let cursor = cluster.start
    for (const index of cluster.items) {
      const rw = rubyWidths[index] ?? 0
      starts[index] = cursor
      ends[index] = cursor + rw
      cursor += rw
    }
  }

  const overLeft = Math.max(0, -(starts[0] ?? 0))
  const overRight = Math.max(0, (ends[count - 1] ?? totalBase) - totalBase)
  return { starts, ends, overLeft, overRight, totalBase }
}

/**
 * Membagi ruang non-ruby di antara dua ruby sebaris agar bacaannya tidak pernah bersentuhan (minimal `minRubyGap`).
 */
export function allocateNeighborOverhang(
  gap: number,
  wantA: number,
  wantB: number,
  minRubyGap = 2,
): { grantA: number; grantB: number } {
  const avail = Math.max(0, gap - minRubyGap)
  if (wantA + wantB <= avail) return { grantA: wantA, grantB: wantB }
  const half = avail / 2
  if (wantA <= half) return { grantA: wantA, grantB: Math.min(wantB, avail - wantA) }
  if (wantB <= half) return { grantA: Math.min(wantA, avail - wantB), grantB: wantB }
  return { grantA: half, grantB: half }
}
