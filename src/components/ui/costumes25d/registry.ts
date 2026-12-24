import type { SetId } from '@/domain/costume'
import type { Costume25DBatch, Costume25DEntry } from './types'

type BatchLoader = () => Promise<Costume25DBatch>

const loadCore: BatchLoader = () => import('./batch-core').then((m) => m.BATCH_CORE)
const loadShowcase: BatchLoader = () => import('./batch-showcase').then((m) => m.BATCH_SHOWCASE)
const loadKitsune: BatchLoader = () => import('./batch-kitsune').then((m) => m.BATCH_KITSUNE)
const loadSpesial1: BatchLoader = () => import('./batch-spesial1').then((m) => m.BATCH_SPESIAL1)
const loadSpesial2: BatchLoader = () => import('./batch-spesial2').then((m) => m.BATCH_SPESIAL2)
const loadSpesial3: BatchLoader = () => import('./batch-spesial3').then((m) => m.BATCH_SPESIAL3)
const loadBiasa1: BatchLoader = () => import('./batch-biasa1').then((m) => m.BATCH_BIASA1)
const loadBiasa2: BatchLoader = () => import('./batch-biasa2').then((m) => m.BATCH_BIASA2)
const loadEvent: BatchLoader = () => import('./batch-event').then((m) => m.BATCH_EVENT)
const loadOni: BatchLoader = () => import('./batch-oni').then((m) => m.BATCH_ONI)
const loadHina: BatchLoader = () => import('./batch-hina').then((m) => m.BATCH_HINA)
const loadDango: BatchLoader = () => import('./batch-dango').then((m) => m.BATCH_DANGO)
const loadKoi: BatchLoader = () => import('./batch-koi').then((m) => m.BATCH_KOI)
const loadKunang: BatchLoader = () => import('./batch-kunang').then((m) => m.BATCH_KUNANG)
const loadBintang: BatchLoader = () => import('./batch-bintang').then((m) => m.BATCH_BINTANG)
const loadKakigori: BatchLoader = () => import('./batch-kakigori').then((m) => m.BATCH_KAKIGORI)

/**
 * Peta malas seluruh 38 set kostum 2.5D ke pemuat batch dinamisnya.
 * JANGAN mengimpor berkas batch secara statis agar muatan awal (`check:load`) tetap di bawah batas.
 */
export const COSTUME_25D_BATCH_MAP: Record<SetId, BatchLoader> = {
  astronot: loadCore,
  kerja: loadCore,
  samurai: loadShowcase,
  tsuyu: loadShowcase,
  penyihir: loadShowcase,
  peri: loadShowcase,
  penyelam: loadShowcase,
  kitsune: loadKitsune,
  kerajaan: loadKitsune,
  bulan: loadKitsune,
  hanabi: loadKitsune,
  sakura: loadKitsune,
  awan: loadSpesial1,
  'kaligrafer-kana': loadSpesial1,
  ninja: loadSpesial1,
  kimono: loadSpesial1,
  ramen: loadSpesial1,
  yukata: loadSpesial2,
  dingin: loadSpesial2,
  parfait: loadSpesial2,
  matcha: loadSpesial2,
  momiji: loadSpesial2,
  persik: loadSpesial3,
  pelabuhan: loadSpesial3,
  takoyaki: loadSpesial3,
  shachihoko: loadSpesial3,
  kondektur: loadBiasa1,
  sekolah: loadBiasa1,
  piyama: loadBiasa1,
  pelaut: loadBiasa1,
  yatai: loadBiasa1,
  kissaten: loadBiasa2,
  roti: loadBiasa2,
  pos: loadBiasa2,
  taiyaki: loadBiasa2,
  bento: loadBiasa2,
  santa: loadEvent,
  oshogatsu: loadEvent,
  oni: loadOni,
  hina: loadHina,
  sanshoku: loadDango,
  koinobori: loadKoi,
  kunang: loadKunang,
  bintang: loadBintang,
  kakigori: loadKakigori,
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
