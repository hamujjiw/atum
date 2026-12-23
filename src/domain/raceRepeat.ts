import { ticketPassed } from './city'
import { reviewXp } from './goals'
import { PAW_MAP_CITIES, pawCityOf } from './pawMap'
import type { ProgressDoc } from './progressModel'
import type { SrsItem } from './srs'

/**
 * XP dari mengulang materi yang sudah lulus (Keputusan bagian 6, Balap Kucing). XP akun tetap penuh; di balapan
 * paling banyak `RANK_REPEAT_CAP` sehari, supaya orang N4 tidak mengejar juara dengan Paw N5 yang gampang.
 */

/** Paw di kota sebelum kota yang tiketnya sudah lulus: dilompati, jadi dihitung sudah lulus walau belum dimainkan. */
export function pawSkipped(progress: ProgressDoc, pawId: string): boolean {
  const city = pawCityOf(pawId)
  if (!city) return false
  return PAW_MAP_CITIES.slice(PAW_MAP_CITIES.indexOf(city) + 1).some((later) =>
    ticketPassed(progress, later),
  )
}

const ready = (item: SrsItem | undefined, now: number) => !item || item.due <= now

/** Latihan yang lebih dari separuh butirnya belum waktunya diulang. Butir yang belum pernah dilihat dihitung baru. */
export function earlyPractice(
  itemIds: readonly string[],
  srs: Readonly<Record<string, SrsItem>>,
  now: number,
): boolean {
  const ids = [...new Set(itemIds)]
  return ids.filter((id) => ready(srs[id], now)).length * 2 < ids.length || ids.length === 0
}

/** Bagian XP ulangan yang datang dari butir yang belum waktunya diulang. */
export function earlyReviewXp(
  answers: ReadonlyMap<string, boolean>,
  srs: Readonly<Record<string, SrsItem>>,
  now: number,
): number {
  const correct = [...answers].filter(([, right]) => right).map(([id]) => id)
  return reviewXp(correct.length) - reviewXp(correct.filter((id) => ready(srs[id], now)).length)
}
