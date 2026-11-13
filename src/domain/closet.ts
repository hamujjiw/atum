import { buildCourseView } from './courseView'
import type { Course, StageMeta, UnitMeta } from './content'
import {
  COSTUMES,
  isCostume,
  PLACEMENT_COSTUMES,
  placementCostumes,
  type CostumeId,
} from './costume'
import type { ProgressDoc } from './progressModel'

/** Katalog kostum dan ekonomi koban (docs/PRD_Kostum_atum.md Bagian 6, 8, dan 9.2). Logika murni tanpa React. */

export type CostumeTier = 'biasa' | 'spesial' | 'langka' | 'eksklusif'
export type CostumeCategory = 'hewan' | 'makanan' | 'profesi' | 'musim' | 'spesial'

/** Harga per tingkat dalam koban. Tingkat eksklusif tidak dijual. */
export const PRICES = { biasa: 150, spesial: 300, langka: 600 } as const

/** Pengembalian untuk tiap kostum lama yang pensiun: harga tingkat Biasa. */
export const LEGACY_REFUND = PRICES.biasa

/** Kostum rancangan katalog yang gambarnya belum ada, jadi belum bisa dimiliki maupun dipakai. */
export type PlannedCostumeId = 'es-krim' | 'kondektur' | 'tukang-pos' | 'syal' | 'tuan'

interface CatalogBase {
  category: CostumeCategory
  tier: CostumeTier
  /** Id kota yang harus sudah terbuka sebelum kostum ini muncul di Toko. */
  city?: string
}

/** Kostum yang gambarnya sudah ada (`CostumeId`) bisa dibeli; yang masih rancangan hanya tercatat. */
export type CatalogEntry = CatalogBase &
  ({ id: CostumeId; available: true } | { id: PlannedCostumeId; available: false })

const ready = (
  id: CostumeId,
  category: CostumeCategory,
  tier: CostumeTier,
  city?: string,
): CatalogEntry => ({ id, category, tier, available: true, ...(city ? { city } : {}) })

const planned = (
  id: PlannedCostumeId,
  category: CostumeCategory,
  tier: CostumeTier,
): CatalogEntry => ({ id, category, tier, available: false })

/**
 * Katalog peluncuran, mengikuti rancangan PRD Bagian 9.2 apa adanya. Kostum baru (es-krim, kondektur, tukang-pos,
 * syal, tuan) belum punya gambar: ubah ke `ready` dan tambahkan id-nya ke `COSTUMES` kalau asetnya sudah ada.
 */
export const CATALOG: readonly CatalogEntry[] = [
  ready('katak', 'hewan', 'biasa'),
  ready('usagi', 'hewan', 'biasa'),
  ready('kuma', 'hewan', 'biasa'),
  ready('pinguin', 'hewan', 'biasa'),
  ready('shiba', 'hewan', 'biasa'),
  ready('panda', 'hewan', 'biasa'),
  ready('rusa', 'hewan', 'biasa'),
  ready('kitsune', 'hewan', 'spesial'),
  ready('onigiri', 'makanan', 'biasa'),
  ready('taiyaki', 'makanan', 'biasa'),
  ready('dango', 'makanan', 'biasa'),
  ready('momo', 'makanan', 'biasa', 'okayama'),
  planned('es-krim', 'makanan', 'spesial'),
  ready('okonomiyaki', 'makanan', 'spesial'),
  ready('ramen', 'makanan', 'spesial'),
  ready('koki', 'profesi', 'biasa'),
  ready('dokter', 'profesi', 'biasa'),
  ready('pelukis', 'profesi', 'biasa'),
  planned('kondektur', 'profesi', 'spesial'),
  planned('tukang-pos', 'profesi', 'spesial'),
  planned('syal', 'musim', 'biasa'),
  ready('yukata', 'musim', 'biasa'),
  ready('happi', 'musim', 'biasa'),
  ready('sakura', 'musim', 'biasa'),
  ready('teru-teru', 'musim', 'biasa'),
  ready('raja', 'spesial', 'langka'),
  ready('penyihir', 'spesial', 'langka'),
  planned('tuan', 'spesial', 'langka'),
  ready('maneki', 'spesial', 'langka'),
  ready('samurai', 'spesial', 'eksklusif'),
]

export const catalogEntry = (id: string): CatalogEntry | undefined =>
  CATALOG.find((entry) => entry.id === id)

/** Harga dalam koban; 0 untuk kostum yang tidak dijual. */
export const priceOf = (entry: CatalogEntry): number =>
  entry.tier === 'eksklusif' ? 0 : PRICES[entry.tier]

export type OwnedFrom = 'shop' | 'legacy' | 'placement'

export interface OwnedCostume {
  at: number
  price: number
  from: OwnedFrom
}

/** Lemari satu akun (`UserDoc.closet`). Saldo koban dihitung dari ini dan XP total, bukan disimpan. */
export interface Closet {
  owned: Partial<Record<CostumeId, OwnedCostume>>
  /** Jumlah harga semua kostum yang dibeli, disimpan supaya tidak dihitung ulang dari harga yang bisa berubah. */
  spent: number
  /** Koban tambahan dari migrasi dan hadiah khusus. */
  bonus: number
  /** 1 kalau migrasi dari sistem keping sudah jalan. */
  migrated: number
  /** 1 kalau kartu pemberitahuan migrasi di Lemari sudah dibaca. */
  seen?: number
}

export const emptyCloset = (migrated = 0): Closet => ({ owned: {}, spent: 0, bonus: 0, migrated })

/** Bentuk data dari penyimpanan lama atau server (kolom kosong `{}`) dirapikan jadi `Closet`. */
export function normalizeCloset(input: unknown): Closet {
  const raw = (input && typeof input === 'object' ? input : {}) as Partial<Closet>
  const owned: Closet['owned'] = {}
  for (const [id, value] of Object.entries(raw.owned ?? {})) {
    if (isCostume(id) && value && typeof value === 'object') owned[id] = value
  }
  const count = (value: unknown) =>
    typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
  return {
    owned,
    spent: count(raw.spent),
    bonus: count(raw.bonus),
    migrated: raw.migrated ? 1 : 0,
    ...(raw.seen ? { seen: 1 } : {}),
  }
}

/** Setiap 1 XP yang didapat memberi 1 koban. */
export const kobanFromXp = (xp: number): number => Math.max(0, xp)

/** Saldo koban = XP total + koban bonus - koban yang sudah dibelanjakan. Tidak pernah negatif. */
export function balance(stats: { xpTotal: number }, closet: Closet): number {
  return Math.max(0, stats.xpTotal + closet.bonus - closet.spent)
}

export type BuyFailure = 'unknown' | 'unavailable' | 'notForSale' | 'locked' | 'owned' | 'balance'

export type BuyCheck =
  { ok: true; price: number } | { ok: false; reason: BuyFailure; short?: number }

/** Kota yang sudah terbuka di peta, dipakai untuk kostum kota di Toko. */
export function openCities(course: Course, progress: ProgressDoc): string[] {
  return buildCourseView(course, progress)
    .cities.filter((city) => city.unlocked)
    .map((city) => city.meta.id)
}

/** Kostum ini tampil di Toko: bisa dijual, gambarnya ada, dan kotanya (kalau ada) sudah terbuka. */
export function inShop(entry: CatalogEntry, cities: readonly string[]): boolean {
  return (
    entry.available && entry.tier !== 'eksklusif' && (!entry.city || cities.includes(entry.city))
  )
}

export function canBuy(
  stats: { xpTotal: number },
  closet: Closet,
  id: string,
  cities: readonly string[],
): BuyCheck {
  const entry = catalogEntry(id)
  if (!entry) return { ok: false, reason: 'unknown' }
  if (!entry.available) return { ok: false, reason: 'unavailable' }
  if (entry.tier === 'eksklusif') return { ok: false, reason: 'notForSale' }
  if (closet.owned[entry.id]) return { ok: false, reason: 'owned' }
  if (!inShop(entry, cities)) return { ok: false, reason: 'locked' }
  const price = priceOf(entry)
  const have = balance(stats, closet)
  if (have < price) return { ok: false, reason: 'balance', short: price - have }
  return { ok: true, price }
}

export type BuyResult =
  | { ok: true; closet: Closet; price: number; balance: number }
  | { ok: false; reason: BuyFailure; short?: number }

/** Membeli satu kostum: koban bertambah di `spent`, XP tidak pernah berkurang. */
export function buy(
  stats: { xpTotal: number },
  closet: Closet,
  id: string,
  cities: readonly string[],
  now: number,
): BuyResult {
  const check = canBuy(stats, closet, id, cities)
  if (!check.ok) return check
  const next: Closet = {
    ...closet,
    owned: { ...closet.owned, [id as CostumeId]: { at: now, price: check.price, from: 'shop' } },
    spent: closet.spent + check.price,
  }
  return { ok: true, closet: next, price: check.price, balance: balance(stats, next) }
}

/** Kostum lama di luar katalog yang pensiun: dikembalikan sebagai koban, bukan masuk lemari. */
export function retiredCount(owned: readonly CostumeId[]): number {
  return owned.filter((id) => !catalogEntry(id)).length
}

/**
 * Migrasi dari sistem keping (PRD Bagian 8). Kostum lama yang ada di katalog baru masuk lemari gratis, yang
 * tidak ada diganti `LEGACY_REFUND` koban per kostum. `fromPlacement` menandai kostum hadiah tes awal.
 */
export function migrateLegacy(
  oldOwned: readonly CostumeId[],
  options: { fromPlacement?: readonly CostumeId[]; now: number },
): Closet {
  const closet = emptyCloset(1)
  for (const id of new Set(oldOwned)) {
    if (!catalogEntry(id)) continue
    closet.owned[id] = {
      at: options.now,
      price: 0,
      from: options.fromPlacement?.includes(id) ? 'placement' : 'legacy',
    }
  }
  closet.bonus = retiredCount([...new Set(oldOwned)]) * LEGACY_REFUND
  return closet
}

/**
 * Sistem keping lama, dipertahankan hanya supaya migrasi bisa menghitung kostum yang sudah dimiliki pengguna
 * lama (PRD Bagian 8). Tidak dipakai di tempat lain: kostum baru dibeli lewat `buy`.
 */

/** Tiga kostum tiap tahap di sistem lama, sama untuk semua akun. Yang berbeda hanya urutan kepingnya. */
const LEGACY_STAGE_COSTUMES: Record<number, readonly [CostumeId, CostumeId, CostumeId]> = {
  // Fukuoka
  1: ['onigiri', 'katak', 'maneki'],
  17: ['panda', 'mentaiko', 'taiyaki'],
  18: ['usagi', 'dango', 'kappa'],
  19: ['koi', 'chochin', 'lebah'],
  // Hiroshima
  2: ['jam-weker', 'bebek', 'daruma'],
  3: ['shinkansen', 'shiba', 'happi'],
  4: ['sakura', 'tanuki', 'teru-teru'],
  5: ['okonomiyaki', 'rusa', 'momiji'],
  6: ['ramen', 'pinguin', 'ninja'],
  7: ['dokter', 'koki', 'naga'],
  8: ['kado', 'unicorn', 'kitsune'],
  20: ['kuma', 'tako', 'sushi'],
  21: ['wisuda', 'penyihir', 'raja'],
  // Okayama
  9: ['momotaro', 'momo', 'kiji'],
  10: ['inu', 'saru', 'oni'],
  11: ['anggur', 'denim', 'tsuru'],
  12: ['matahari', 'awan', 'pelangi'],
  13: ['semangka', 'karasu', 'kura'],
  14: ['pemadam', 'polisi', 'pilot'],
  15: ['yukata', 'pelukis', 'astronot'],
  16: ['bajak-laut', 'kapten', 'harimau'],
}

/** Keping tiap kostum di sistem lama: papan 3 x 2. */
export const LEGACY_PIECES_PER_COSTUME = 6
const LEGACY_STAGE_PIECES = LEGACY_PIECES_PER_COSTUME * 3

const sessionsOf = (unit: UnitMeta) =>
  unit.lessons.reduce((sum, lesson) => sum + lesson.sessions, 0)

/** Sesi pelajaran yang sudah selesai di satu tahap. Unit yang sudah lulus (termasuk lewat tes lompat dan tes awal) dihitung penuh. */
function sessionsDone(stage: StageMeta, progress: ProgressDoc) {
  return stage.units.reduce((sum, unit) => {
    if (progress.units[unit.id]?.status === 'completed') return sum + sessionsOf(unit)
    return (
      sum +
      unit.lessons.reduce(
        (inner, lesson) =>
          inner + Math.min(progress.lessons[lesson.id]?.sessionsDone ?? 0, lesson.sessions),
        0,
      )
    )
  }, 0)
}

/** Bilangan acak berbiji (mulberry32), supaya hasilnya tetap sama untuk akun yang sama. */
function random(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function shuffled<T>(list: readonly T[], next: () => number): T[] {
  const copy = [...list]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(next() * (index + 1))
    const held = copy[index] as T
    copy[index] = copy[other] as T
    copy[other] = held
  }
  return copy
}

/**
 * Sesi (urutan ke-n di tahap itu, mulai 0) yang memberi keping untuk satu akun. Sesi pertama tahap itu selalu
 * memberi keping. Sisanya: sesi tahap dibagi rata jadi 17 bagian dan di tiap bagian satu sesi acak memberi
 * keping, jadi ketiga kostum lengkap tepat saat semua sesi tahap itu selesai.
 */
export function legacyPieceSessions(stage: StageMeta, seed: number): number[] {
  const total = stage.units.reduce((sum, unit) => sum + sessionsOf(unit), 0)
  if (total === 0) return []
  const next = random(seed ^ Math.imul(stage.id, 0x85ebca6b))
  const rest = Math.max(1, total - 1)
  return Array.from({ length: LEGACY_STAGE_PIECES }, (_, index) => {
    if (index === 0) return 0
    const start = 1 + Math.floor(((index - 1) * rest) / (LEGACY_STAGE_PIECES - 1))
    const end = 1 + Math.floor((index * rest) / (LEGACY_STAGE_PIECES - 1))
    return Math.min(total - 1, start + Math.floor(next() * Math.max(1, end - start)))
  })
}

/** Jumlah keping yang sudah didapat di satu tahap. */
export function legacyStagePieces(stage: StageMeta, progress: ProgressDoc, seed: number): number {
  const done = sessionsDone(stage, progress)
  return legacyPieceSessions(stage, seed).filter((session) => session < done).length
}

/**
 * Urutan keping satu tahap untuk satu akun: urutan ketiga kostum dan urutan keping di tiap kostum diacak
 * dari `seed` (waktu akun dibuat), jadi tiap akun mendapat keping berbeda tapi kostumnya sama.
 */
export function legacyPieceOrder(stage: StageMeta, seed: number) {
  const set = LEGACY_STAGE_COSTUMES[stage.id]
  if (!set) return []
  const next = random(seed ^ Math.imul(stage.id, 0x9e3779b1))
  const pieces = Array.from({ length: LEGACY_PIECES_PER_COSTUME }, (_, index) => index)
  return shuffled(set, next).flatMap((costume) =>
    shuffled(pieces, next).map((piece) => ({ costume, piece })),
  )
}

/**
 * Kostum yang dimiliki di sistem keping: kostum tes awal (kalau ada) dan tiap kostum tahap yang kepingnya
 * lengkap, urut per tahap di kursus.
 */
export function legacyOwnedCostumes(
  course: Course,
  progress: ProgressDoc,
  seed: number,
): CostumeId[] {
  const fromPlacement = placementCostumes(course, progress.placement?.result)
  return course.stages.flatMap((stage) => {
    if (!LEGACY_STAGE_COSTUMES[stage.id]) return []
    const order = legacyPieceOrder(stage, seed)
    const got = order.slice(0, legacyStagePieces(stage, progress, seed))
    const done = [...new Set(order.map((slot) => slot.costume))].filter(
      (costume) =>
        got.filter((slot) => slot.costume === costume).length >= LEGACY_PIECES_PER_COSTUME,
    )
    const rare = PLACEMENT_COSTUMES[stage.id]
    return rare && fromPlacement.includes(rare) ? [rare, ...done] : done
  })
}

/**
 * Menjalankan migrasi dari progres yang ada: kostum lama dihitung dengan sistem keping
 * (`legacyOwnedCostumes` dan `placementCostumes`). `worn` yang tidak ada di lemari baru dilepas.
 */
export function legacyCloset(
  course: Course,
  progress: ProgressDoc,
  seed: number,
  worn: CostumeId | null | undefined,
  now: number,
): { closet: Closet; costume: CostumeId | null; refunded: number } {
  const old = legacyOwnedCostumes(course, progress, seed)
  const closet = migrateLegacy(old, {
    fromPlacement: placementCostumes(course, progress.placement?.result),
    now,
  })
  const costume = worn && closet.owned[worn] ? worn : null
  return { closet, costume, refunded: closet.bonus }
}

/** Kostum hadiah tes awal langsung masuk lemari. */
export function grantPlacement(closet: Closet, ids: readonly CostumeId[], now: number): Closet {
  const owned = { ...closet.owned }
  for (const id of ids) owned[id] ??= { at: now, price: 0, from: 'placement' }
  return { ...closet, owned }
}

/** Id kostum dalam katalog yang gambarnya ada, sebagai pegangan tes. */
export const availableIds = (): CostumeId[] =>
  CATALOG.flatMap((entry) => (entry.available ? [entry.id] : []))

/** Semua id kostum yang masih punya gambar tetapi tidak ada di katalog baru (pensiun). */
export const retiredIds = (): CostumeId[] => COSTUMES.filter((id) => !catalogEntry(id))
