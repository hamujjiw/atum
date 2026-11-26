import type { CityView, CourseView } from '@/domain/courseView'

/**
 * Menentukan apakah pengguna kembali ke kota yang sudah pernah dikunjungi / dilewati:
 * - kota sudah tercatat di `arrivals`, atau
 * - kota sudah punya unit selesai, atau
 * - kota berada di belakang kota terjauh yang sudah dibuka/dikunjungi pengguna.
 */
export function isReturningToCity(
  target: CityView,
  view: CourseView,
  arrivals: readonly string[] | undefined,
): boolean {
  const visited = arrivals ?? []
  if (visited.includes(target.meta.id)) return true
  if (target.unitsDone > 0) return true
  const targetIndex = view.cities.findIndex((entry) => entry.meta.id === target.meta.id)
  if (targetIndex < 0) return false
  return view.cities.some(
    (entry, index) =>
      index > targetIndex && (entry.reached || visited.includes(entry.meta.id)),
  )
}
