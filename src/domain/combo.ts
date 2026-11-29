export function bestCombo(answers: readonly { correct: boolean }[]): number {
  let best = 0
  let current = 0
  for (const answer of answers) {
    current = answer.correct ? current + 1 : 0
    best = Math.max(best, current)
  }
  return best
}

/**
 * Sistem eskalasi kombo bertingkat (tiered combo):
 * - Tier 1 (2–4×): hangat & ceria (aksen coral/amber lembut, ikon nikukyū).
 * - Tier 2 (5–9×): energetik & bercahaya (aksen vermilion torii + emas, cincin ekspansi + percikan kelopak).
 * - Tier 3 (10×+): epik & celebratory (gradasi emas koban hangat + shimmer, burst bintang/nikukyū simetris).
 */
export type ComboTier = 1 | 2 | 3

/** Pop perayaan antara soal di sesi pelajaran, tampil sekali untuk kombo tepat 5 dan 10. */
export type ComboPage = 5 | 10

export const comboPageFor = (combo: number): ComboPage | null =>
  combo === 5 || combo === 10 ? combo : null

export function comboTierFor(count: number): ComboTier | null {
  if (count < 2) return null
  if (count < 5) return 1
  if (count < 10) return 2
  return 3
}
