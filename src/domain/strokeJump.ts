import type { Point } from './strokeMatch'

/** Satu titik sentuh mentah: letak di kanvas (satuan SVG, 109 x 109) dan waktunya dalam milidetik. */
export interface TouchSample extends Point {
  time: number
}

/** Lompatan lebih pendek dari ini masih wajar untuk jari yang cepat. */
const MIN_JUMP = 25
/** Lompatan harus lebih cepat daripada gerak jari tepat sebelumnya. */
const SPEED_RATIO = 2.5
/** Bilah browser hanya menggeser letak ke atas atau ke bawah, jadi gerak menyampingnya kecil. */
const SIDEWAYS_RATIO = 0.4

/**
 * Browser bawaan aplikasi lain (Snapchat dan sejenisnya) menciutkan bilahnya saat jari bergerak. Letak sentuh yang
 * diterima halaman lalu melompat lurus ke atas atau ke bawah, padahal jarinya tidak. Goresan disambung lagi dari titik
 * sebelum lompatan, dan titik sesudahnya digeser sejauh lompatan itu.
 */
export function withoutJumps(samples: TouchSample[]): Point[] {
  let shift = 0
  let speed = 0
  return samples.map((sample, i) => {
    const before = samples[i - 1]
    if (before) {
      const dx = sample.x - before.x
      const dy = sample.y - before.y
      const step = Math.hypot(dx, dy)
      const pace = step / Math.max(1, sample.time - before.time)
      const jumped =
        i > 1 &&
        Math.abs(dy) >= MIN_JUMP &&
        Math.abs(dx) <= Math.abs(dy) * SIDEWAYS_RATIO &&
        pace >= speed * SPEED_RATIO
      if (jumped) shift -= dy
      else speed = pace
    }
    return { x: sample.x, y: sample.y + shift }
  })
}
