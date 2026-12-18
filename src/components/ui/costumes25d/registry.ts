import type { SetId } from '@/domain/costume'
import type { Costume25DBatch, Costume25DEntry } from './types'

type BatchLoader = () => Promise<Costume25DBatch>

const loadCore: BatchLoader = () => import('./batch-core').then((m) => m.BATCH_CORE)
const loadSpesial3: BatchLoader = () => import('./batch-spesial3').then((m) => m.BATCH_SPESIAL3)

/**
 * Peta malas set kostum 2.5D ke pemuat batch dinamisnya.
 * JANGAN mengimpor berkas batch secara statis agar muatan awal (`check:load`) tetap di bawah batas.
 */
export const COSTUME_25D_BATCH_MAP: Partial<Record<SetId, BatchLoader>> = {
  astronot: loadCore,
  kerja: loadCore,
  persik: loadSpesial3,
  pelabuhan: loadSpesial3,
  takoyaki: loadSpesial3,
  shachihoko: loadSpesial3,
}

export const HAS_COSTUME_25D: ReadonlySet<SetId> = new Set(
  Object.keys(COSTUME_25D_BATCH_MAP) as SetId[],
)

const loadedEntries = new Map<SetId, Costume25DEntry>()
const inflightLoaders = new Map<BatchLoader, Promise<void>>()

export function getLoadedCostume25D(id: SetId): Costume25DEntry | null {
  return loadedEntries.get(id) ?? null
}

export async function loadCostume25D(id: SetId): Promise<Costume25DEntry | null> {
  const cached = loadedEntries.get(id)
  if (cached) return cached
  const loader = COSTUME_25D_BATCH_MAP[id]
  if (!loader) return null

  let pending = inflightLoaders.get(loader)
  if (!pending) {
    pending = loader()
      .then((batch) => {
        for (const [key, entry] of Object.entries(batch) as [
          SetId,
          Costume25DEntry | undefined,
        ][]) {
          if (entry) loadedEntries.set(key, entry)
        }
      })
      .finally(() => {
        inflightLoaders.delete(loader)
      })
    inflightLoaders.set(loader, pending)
  }

  await pending
  return loadedEntries.get(id) ?? null
}
