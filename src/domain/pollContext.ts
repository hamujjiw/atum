import type { ProgressDoc } from './progressModel'
import { pawEvidence } from './paw01'
import { allMapPaws } from './pawMap'
import { pawLevel, type PollLevel } from './poll'

/** Paw terakhir yang telapaknya lulus dan level yang sedang dijalani (`Kana` sebelum kana selesai). */
export function pollContext(
  progress: ProgressDoc,
  kanaDone: boolean,
): { level: PollLevel; lastPaw: string | null } {
  let lastPaw: string | null = null
  let next: string | null = null
  for (const paw of allMapPaws) {
    if (pawEvidence(progress, 'palm', paw.id)) lastPaw = paw.id
    else next ??= paw.id
  }
  return { level: kanaDone ? pawLevel(next ?? lastPaw) : 'Kana', lastPaw }
}
