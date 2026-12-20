import { useEffect, useMemo, useState } from 'react'
import type { Item } from '@/domain/content'
import type { SrsItem } from '@/domain/srs'
import { itemsById } from '@/services/local/contentService'

const hasKn3 = (srsItems: Readonly<Record<string, SrsItem>>) => {
  for (const id in srsItems) {
    if (id.startsWith('kn3-')) return true
  }
  return false
}

let cachedExtra: Record<string, Item> | null = null

/**
 * Mengembalikan kamus butir SRS (`itemsById`) tanpa memuat `kotoba-n3.json` kecuali pengguna
 * sudah memiliki minimal satu kata Kotoba N3 (`kn3-*`) di progres SRS-nya.
 */
export function useSrsDictionary(
  srsItems: Readonly<Record<string, SrsItem>>,
): Record<string, Item> {
  const needsKn3 = hasKn3(srsItems)
  const [extra, setExtra] = useState<Record<string, Item> | null>(() =>
    needsKn3 ? cachedExtra : null,
  )

  useEffect(() => {
    if (!needsKn3 || extra) return
    let active = true
    void import('@/services/local/kotobaN3Service')
      .then((mod) => mod.loadKotobaN3Items())
      .then((loaded) => {
        cachedExtra = loaded
        if (active) setExtra(loaded)
      })
    return () => {
      active = false
    }
  }, [needsKn3, extra])

  return useMemo(() => (extra ? { ...itemsById, ...extra } : itemsById), [extra])
}
