import { buildCourseView } from './courseView'
import type { Course, StageMeta, UnitMeta } from './content'
import {
  isSet,
  KANA_MASTERY_SET,
  PLACEMENT_SETS,
  SETS,
  placementCostumes,
  type CostumeId,
  type SetId,
} from './costume'
import type { ProgressDoc } from './progressModel'

/** Katalog set kostum dan ekonomi koban (docs/PRD_Kostum_Set_atum.md Bagian 2 dan 3). Logika murni tanpa React. */

export type ItemTier = 'biasa' | 'spesial' | 'langka' | 'legendaris' | 'eksklusif'

/** Urutan tampilan kelangkaan di Toko dari paling rendah ke paling tinggi. */
export const TIER_ORDER: Readonly<Record<ItemTier, number>> = {
  biasa: 0,
  spesial: 1,
  langka: 2,
  legendaris: 3,
  eksklusif: 4,
}

/** Harga per tingkat dalam koban. Tingkat eksklusif tidak dijual. */
export const PRICES = { biasa: 150, spesial: 300, langka: 600, legendaris: 1200 } as const

/** Pengembalian untuk tiap kostum set lama yang pensiun: harga tingkat Biasa. */
export const LEGACY_REFUND = PRICES.biasa

/** Versi migrasi lemari. Naik tiap kali bentuk lemari berubah, supaya migrasi diulang di perangkat yang sudah menjalankan versi lama. */
export const CLOSET_VERSION = 4
/** Versi lemari satu set (sebelum koban tercatat sendiri); dihasilkan `migrateLegacy` dan `migrateSetCloset`. */
const SET_CLOSET_VERSION = 3

export interface CatalogEntry {
  id: SetId
  tier: ItemTier
  /** Gambarnya sudah ada, jadi bisa dimiliki dan dipakai. */
  available: boolean
  /** Id kota yang harus sudah terbuka sebelum set ini muncul di Toko. */
  city?: string
}

const set = (id: SetId, tier: ItemTier, city?: string): CatalogEntry => ({
  id,
  tier,
  available: true,
  ...(city ? { city } : {}),
})

/** Katalog kostum set: 34 set dijual (13 Biasa, 12 Spesial, 8 Langka, 1 Legendaris) ditambah set eksklusif prestasi dan event. */
export const CATALOG: readonly CatalogEntry[] = [
  set('kerja', 'biasa'),
  set('kondektur', 'biasa'),
  set('ramen', 'biasa'),
  set('sekolah', 'biasa'),
  set('piyama', 'biasa'),
  set('pelaut', 'biasa'),
  set('yatai', 'biasa', 'fukuoka'),
  set('tsuyu', 'biasa'),
  set('kissaten', 'biasa'),
  set('roti', 'biasa'),
  set('pos', 'biasa'),
  set('taiyaki', 'biasa'),
  set('bento', 'biasa'),
  set('kimono', 'spesial'),
  set('ninja', 'spesial'),
  set('yukata', 'spesial'),
  set('dingin', 'spesial'),
  set('parfait', 'spesial'),
  set('penyihir', 'spesial'),
  set('matcha', 'spesial'),
  set('momiji', 'spesial', 'hiroshima'),
  set('persik', 'spesial', 'okayama'),
  set('pelabuhan', 'spesial', 'kobe'),
  set('takoyaki', 'spesial', 'osaka'),
  set('shachihoko', 'spesial', 'nagoya'),
  set('peri', 'langka'),
  set('kerajaan', 'langka'),
  set('bulan', 'langka'),
  set('hanabi', 'langka'),
  set('astronot', 'langka'),
  set('penyelam', 'langka'),
  set('sakura', 'langka'),
  set('awan', 'langka'),
  set('kitsune', 'legendaris', 'kyoto'),
  set('samurai', 'eksklusif'),
  set('kaligrafer-kana', 'eksklusif'),
  set('santa', 'eksklusif'),
  set('oshogatsu', 'eksklusif'),
  set('oni', 'eksklusif'),
  set('hina', 'eksklusif'),
  set('sanshoku', 'eksklusif'),
  set('koinobori', 'eksklusif'),
  set('kunang', 'eksklusif'),
  set('bintang', 'eksklusif'),
  set('kakigori', 'eksklusif'),
]

export const catalogEntry = (id: string): CatalogEntry | undefined =>
  CATALOG.find((entry) => entry.id === id)

/** Harga dalam koban; 0 untuk set yang tidak dijual. */
export const priceOf = (entry: CatalogEntry): number =>
  entry.tier === 'eksklusif' ? 0 : PRICES[entry.tier]

export type OwnedFrom = 'shop' | 'legacy' | 'placement' | 'achievement'

export interface OwnedItem {
  at: number
  price: number
  from: OwnedFrom
}

/** Lemari satu akun (`UserDoc.closet`). Koban tercatat di sini (`legacy`, `earned`), bukan turunan XP. */
export interface Closet {
  owned: Partial<Record<SetId, OwnedItem>>
  /** Set yang sedang dipakai; kosong berarti tanpa kostum. */
  wear?: SetId
  /** Jumlah harga semua set yang dibeli, disimpan supaya tidak dihitung ulang dari harga yang bisa berubah. */
  spent: number
  /** Koban tambahan dari migrasi dan hadiah khusus. */
  bonus: number
  /** Saldo XP yang dibekukan saat ekonomi koban baru dipasang (koban lama yang dipertahankan). */
  legacy: number
  /** Total koban dari sumber baru sejak ekonomi baru. Hanya bertambah. */
  earned: number
  /** Koban harian hari ini; tanggal lain dianggap 0. */
  today?: { d: string; n: number }
  /** Klaim sekali seumur akun, kuncinya seperti `unit:f-u3`, `tahap:3`, `surat:surat-h3`, `minggu:2026-W46`. */
  claims: Record<string, 1>
  /** Versi migrasi lemari (`CLOSET_VERSION`); 0 berarti belum dimigrasi. */
  migrated: number
  /** 1 kalau kartu pemberitahuan migrasi di Lemari sudah dibaca. */
  seen?: number
  /** 1 kalau ikon Toko sudah memantul sekali karena koban cukup (PRD Bagian 5). */
  shopNudged?: number
  /** 1 kalau Toko sudah dibuka sejak titik merah muncul. */
  shopSeen?: number
}

export const emptyCloset = (migrated = 0): Closet => ({
  owned: {},
  spent: 0,
  bonus: 0,
  legacy: 0,
  earned: 0,
  claims: {},
  migrated,
})

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

/** Bentuk data dari penyimpanan lama atau server (kolom kosong `{}`) dirapikan jadi `Closet`. Id yang bukan set dibuang. */
export function normalizeCloset(input: unknown, allowAnyWear = false): Closet {
  const raw = (input && typeof input === 'object' ? input : {}) as Partial<Record<string, unknown>>
  // Lemari versi 2 menyimpan id aksesori yang dibuang di bawah, jadi diubah dulu sebelum dirapikan.
  if (raw.migrated === 2) return migrateSetCloset(raw)
  const owned: Closet['owned'] = {}
  const rawOwned = (raw.owned && typeof raw.owned === 'object' ? raw.owned : {}) as Record<
    string,
    unknown
  >
  for (const [id, value] of Object.entries(rawOwned)) {
    if (isSet(id) && value && typeof value === 'object') owned[id] = value as OwnedItem
  }
  const wear = raw.wear
  const count = (value: unknown) =>
    typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
  const claims: Closet['claims'] = {}
  if (raw.claims && typeof raw.claims === 'object' && !Array.isArray(raw.claims)) {
    const rawClaims = raw.claims as Record<string, unknown>
    for (const key of Object.keys(rawClaims)) {
      if (!UNSAFE_KEYS.has(key) && rawClaims[key]) claims[key] = 1
    }
  }
  const day = raw.today as { d?: unknown; n?: unknown } | null | undefined
  return {
    owned,
    ...(isSet(wear) && (owned[wear] || allowAnyWear) ? { wear } : {}),
    spent: count(raw.spent),
    bonus: count(raw.bonus),
    legacy: count(raw.legacy),
    earned: count(raw.earned),
    ...(day && typeof day.d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day.d)
      ? { today: { d: day.d, n: count(day.n) } }
      : {}),
    claims,
    migrated: count(raw.migrated),
    ...(raw.seen ? { seen: 1 } : {}),
    ...(raw.shopNudged ? { shopNudged: 1 } : {}),
    ...(raw.shopSeen ? { shopSeen: 1 } : {}),
  }
}

/** Memakai (atau melepas, dengan `null`) satu set. Set yang belum dimiliki ditolak, kecuali `any` (akun admin). */
export function setWear(closet: Closet, id: SetId | null, any = false): Closet {
  if (id === null) {
    if (closet.wear === undefined) return closet
    const rest = { ...closet }
    delete rest.wear
    return rest
  }
  if (!closet.owned[id] && !any) return closet
  return { ...closet, wear: id }
}

/** Lemari admin: semua set dianggap dimiliki tanpa memotong koban (hanya tampilan, tidak disimpan). */
export function adminCloset(closet: Closet): Closet {
  const owned = { ...closet.owned }
  for (const id of SETS) owned[id] ??= { at: 0, price: 0, from: 'shop' }
  return { ...closet, owned }
}

/** Saldo koban = koban lama + koban baru + bonus - yang sudah dibelanjakan. Tidak pernah negatif. */
export function balance(closet: Closet): number {
  return Math.max(0, closet.legacy + closet.earned + closet.bonus - closet.spent)
}

export type BuyFailure = 'unknown' | 'unavailable' | 'notForSale' | 'locked' | 'owned' | 'balance'

export type BuyCheck =
  { ok: true; price: number } | { ok: false; reason: BuyFailure; short?: number }

/** Kota yang sudah terbuka di peta, dipakai untuk set kota di Toko. */
export function openCities(course: Course, progress: ProgressDoc): string[] {
  return buildCourseView(course, progress)
    .cities.filter((city) => city.unlocked)
    .map((city) => city.meta.id)
}

/** Set ini tampil di Toko: bisa dijual, gambarnya ada, dan kotanya (kalau ada) sudah terbuka. */
export function inShop(entry: CatalogEntry, cities: readonly string[]): boolean {
  return (
    entry.available && entry.tier !== 'eksklusif' && (!entry.city || cities.includes(entry.city))
  )
}

export function canBuy(closet: Closet, id: string, cities: readonly string[]): BuyCheck {
  const entry = catalogEntry(id)
  if (!entry) return { ok: false, reason: 'unknown' }
  if (!entry.available) return { ok: false, reason: 'unavailable' }
  if (entry.tier === 'eksklusif') return { ok: false, reason: 'notForSale' }
  if (closet.owned[entry.id]) return { ok: false, reason: 'owned' }
  if (!inShop(entry, cities)) return { ok: false, reason: 'locked' }
  const price = priceOf(entry)
  const have = balance(closet)
  if (have < price) return { ok: false, reason: 'balance', short: price - have }
  return { ok: true, price }
}

export type BuyResult =
  | { ok: true; closet: Closet; price: number; balance: number }
  | { ok: false; reason: BuyFailure; short?: number }

/** Membeli satu set: koban bertambah di `spent`, koban yang didapat tidak pernah berkurang. */
export function buy(closet: Closet, id: string, cities: readonly string[], now: number): BuyResult {
  const check = canBuy(closet, id, cities)
  if (!check.ok) return check
  const next: Closet = {
    ...closet,
    owned: { ...closet.owned, [id as SetId]: { at: now, price: check.price, from: 'shop' } },
    spent: closet.spent + check.price,
  }
  return { ok: true, closet: next, price: check.price, balance: balance(next) }
}

/** Kostum set lama yang diganti set baru: Samurai lama menjadi set `samurai`. */
const LEGACY_REPLACED: Partial<Record<CostumeId, SetId>> = { samurai: 'samurai' }

/**
 * Migrasi dari kostum set lama (PRD Bagian 3 v1). Semua kostum lama dikembalikan `LEGACY_REFUND` koban per
 * kostum; Samurai lama menjadi set `samurai`, hadiah tes awal.
 */
export function migrateLegacy(oldOwned: readonly CostumeId[], options: { now: number }): Closet {
  const closet = emptyCloset(SET_CLOSET_VERSION)
  for (const id of new Set(oldOwned)) {
    const replacement = LEGACY_REPLACED[id]
    if (replacement) closet.owned[replacement] = { at: options.now, price: 0, from: 'placement' }
    else closet.bonus += LEGACY_REFUND
  }
  return closet
}

/**
 * Lemari versi 2 (aksesori tiga tempat) menjadi versi 3 (satu set, PRD Bagian 2). `kabuto` menjadi set `samurai`;
 * barang lain yang dibeli dikembalikan sebesar harga yang benar-benar dibayar, tanpa mengubah `spent`; pakaian
 * dikosongkan kecuali kabuto. Kartu pemberitahuan tampil lagi kalau ada yang diganti.
 */
export function migrateSetCloset(old: unknown): Closet {
  const raw = (old && typeof old === 'object' ? old : {}) as {
    owned?: Record<string, { at?: number; price?: number; from?: string } | undefined>
    wear?: { head?: string }
    spent?: unknown
    bonus?: unknown
    seen?: unknown
  }
  const count = (value: unknown) =>
    typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
  const closet = emptyCloset(SET_CLOSET_VERSION)
  closet.spent = count(raw.spent)
  closet.bonus = count(raw.bonus)
  let replaced = false
  for (const [id, entry] of Object.entries(raw.owned ?? {})) {
    if (!entry || typeof entry !== 'object') continue
    if (id === 'kabuto') {
      closet.owned.samurai = {
        at: count(entry.at),
        price: 0,
        from: entry.from === 'shop' || entry.from === 'legacy' ? entry.from : 'placement',
      }
    } else if (entry.from === 'shop') {
      closet.bonus += count(entry.price)
      replaced = true
    }
  }
  if (raw.wear?.head === 'kabuto' && closet.owned.samurai) closet.wear = 'samurai'
  if (raw.seen && !replaced) closet.seen = 1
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

/** Kostum langka tes awal di sistem lama; sekarang diganti set eksklusif di `PLACEMENT_SETS`. */
const LEGACY_RARE: Record<number, CostumeId> = { 1: 'samurai' }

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
    const rare = PLACEMENT_SETS[stage.id]
    return rare && fromPlacement.includes(rare) ? [LEGACY_RARE[stage.id]!, ...done] : done
  })
}

/**
 * Menjalankan migrasi dari progres yang ada: kostum lama dihitung dengan sistem keping
 * (`legacyOwnedCostumes`), lalu dikembalikan sebagai koban (Samurai lama menjadi set `samurai`).
 */
export function legacyCloset(
  course: Course,
  progress: ProgressDoc,
  seed: number,
  now: number,
): { closet: Closet; refunded: number } {
  const closet = migrateLegacy(legacyOwnedCostumes(course, progress, seed), { now })
  return { closet, refunded: closet.bonus }
}

/** Set hadiah tes awal langsung masuk lemari. */
export function grantPlacement(closet: Closet, ids: readonly SetId[], now: number): Closet {
  const owned = { ...closet.owned }
  for (const id of ids) owned[id] ??= { at: now, price: 0, from: 'placement' }
  return { ...closet, owned }
}

/** Set hadiah prestasi langsung masuk lemari sekali tanpa duplikasi. */
export function grantAchievement(closet: Closet, ids: readonly SetId[], now: number): Closet {
  let owned: Closet['owned'] | undefined
  for (const id of ids) {
    if (closet.owned[id]) continue
    owned ??= { ...closet.owned }
    owned[id] = { at: now, price: 0, from: 'achievement' }
  }
  return owned ? { ...closet, owned } : closet
}

/** Memberi set eksklusif `kaligrafer-kana` kalau pengguna sudah menguasai seluruh Hiragana & Katakana. */
export function grantKanaMasterySet(closet: Closet, hasKanaMastery: boolean, now: number): Closet {
  if (!hasKanaMastery || closet.owned[KANA_MASTERY_SET]) return closet
  return grantAchievement(closet, [KANA_MASTERY_SET], now)
}

/** Id set yang gambarnya ada, sebagai pegangan tes. */
export const availableIds = (): SetId[] =>
  CATALOG.flatMap((entry) => (entry.available ? [entry.id] : []))

/** Set yang dijual, belum dimiliki, dan terjangkau paling murah di Toko; kosong kalau tidak ada. */
export function cheapestBuyable(
  closet: Closet,
  cities: readonly string[],
): CatalogEntry | undefined {
  return CATALOG.filter((entry) => inShop(entry, cities) && !closet.owned[entry.id]).sort(
    (a, b) => priceOf(a) - priceOf(b),
  )[0]
}

/** Titik merah dan pantulan ikon Toko (PRD Bagian 5): saldo cukup untuk set termurah yang belum dimiliki. */
export function shopReady(closet: Closet, cities: readonly string[]): boolean {
  const cheapest = cheapestBuyable(closet, cities)
  return cheapest !== undefined && balance(closet) >= priceOf(cheapest)
}

/** Isi `closet.shopSeen`: Toko sudah dibuka, titik merah hilang dan tidak kembali. */
export const markShopSeen = (closet: Closet): Closet =>
  closet.shopSeen ? closet : { ...closet, shopSeen: 1 }

/** Isi `closet.shopNudged`: ikon Toko sudah memantul sekali. */
export const markShopNudged = (closet: Closet): Closet =>
  closet.shopNudged ? closet : { ...closet, shopNudged: 1 }

/** Jumlah koban per sumber (Ekonomi Koban bagian 3). `daily` dibatasi `DAILY_CAP` per hari, sisanya tidak. */
export const KOBAN = {
  sesi: 2,
  paw: 4,
  huruf: 2,
  target: 5,
  ulangan: 3,
  unit: 15,
  tahap: 30,
  tiket: 60,
  surat: 10,
  cerita: 5,
  obrolan: 5,
  kana: 25,
  minggu: 20,
  simulasi: 60,
} as const
export const DAILY_CAP = 15
/** Batas harian selama Pass atau Maneki berlaku (`dailyCapOf`). */
export const PLAN_DAILY_CAP = 25

export interface KobanAward {
  /** Kunci klaim sekali seumur akun; tanpa kunci selalu diberikan. */
  key?: string
  amount: number
  daily: boolean
}

/** Koban harian yang sudah didapat pada tanggal `today`. */
export const kobanToday = (closet: Closet, today: string): number =>
  closet.today?.d === today ? closet.today.n : 0

/**
 * Memberi koban. Award yang kuncinya sudah di `claims` dilewati; yang harian dipotong supaya total hari itu
 * tidak melewati `cap`, dan kuncinya tetap dicatat walau terpotong jadi 0 supaya tidak bisa diklaim besok.
 * `capped` benar kalau ada award harian yang terpotong.
 */
export function awardKoban(
  closet: Closet,
  awards: readonly KobanAward[],
  today: string,
  cap = DAILY_CAP,
): { closet: Closet; gained: number; capped: boolean } {
  const claims = { ...closet.claims }
  let day = kobanToday(closet, today)
  let gained = 0
  let capped = false
  let touched = false
  for (const award of awards) {
    if (award.key && claims[award.key]) continue
    if (award.key) {
      claims[award.key] = 1
      touched = true
    }
    let amount = Math.max(0, Math.floor(award.amount))
    if (award.daily) {
      const room = Math.max(0, cap - day)
      if (amount > room) {
        amount = room
        capped = true
      }
      day += amount
    }
    gained += amount
  }
  if (!touched && gained === 0) return { closet, gained, capped }
  return {
    closet: {
      ...closet,
      earned: closet.earned + gained,
      claims,
      ...(day > 0 || closet.today?.d === today ? { today: { d: today, n: day } } : {}),
    },
    gained,
    capped,
  }
}

/** Kunci klaim ujian tahap: `tahap-3-ujian` menjadi `tahap:3`. */
export const examClaim = (examId: string): string =>
  `tahap:${examId.replace(/^tahap-/, '').replace(/-ujian$/, '')}`

const dayMs = 86_400_000
const dateMs = (date: string): number => {
  const [y, m, d] = date.split('-').map(Number)
  return Date.UTC(y!, (m ?? 1) - 1, d ?? 1)
}
const dateOf = (ms: number): string => new Date(ms).toISOString().slice(0, 10)

/** Tujuh tanggal minggu Senin sampai Minggu yang memuat `date` (YYYY-MM-DD). */
export function weekDates(date: string): string[] {
  const ms = dateMs(date)
  const monday = ms - ((new Date(ms).getUTCDay() + 6) % 7) * dayMs
  return Array.from({ length: 7 }, (_, i) => dateOf(monday + i * dayMs))
}

/** Kunci minggu ISO, mis. `2026-W46`; tahunnya tahun Kamis di minggu itu. */
export function weekKey(date: string): string {
  const thursday = dateMs(weekDates(date)[3]!)
  const year = new Date(thursday).getUTCFullYear()
  const week = Math.floor((thursday - Date.UTC(year, 0, 1)) / dayMs / 7) + 1
  return `${year}-W${String(week).padStart(2, '0')}`
}

/** Kunci klaim dari progres yang sudah ada, supaya yang selesai sebelum ekonomi baru tidak bisa diklaim lagi. */
export function claimsFromProgress(
  progress: ProgressDoc,
  badges: Readonly<Record<string, number | undefined>> = {},
): Closet['claims'] {
  const claims: Closet['claims'] = {}
  for (const [id, lesson] of Object.entries(progress.lessons)) {
    if (lesson.completedAt === null) {
      for (let n = 1; n <= lesson.sessionsDone; n++) claims[`sesi:${id}:${n}`] = 1
      continue
    }
    if (id.startsWith('surat-')) claims[`surat:${id}`] = 1
    else if (id.startsWith('cerita-')) claims[`cerita:${id.slice(7)}`] = 1
    else if (id.startsWith('ngobrol-')) claims[`obrolan:${id.slice(8)}`] = 1
    else if (id !== 'ngobrol') {
      for (let n = 1; n <= Math.max(lesson.sessionsDone, MAX_SESSIONS); n++)
        claims[`sesi:${id}:${n}`] = 1
      claims[`paw:${id}`] = 1
    }
  }
  for (const [id, unit] of Object.entries(progress.units)) {
    if (unit.status !== 'completed') continue
    if (/^tahap-\d+-ujian$/.test(id)) claims[examClaim(id)] = 1
    else if (id.startsWith('tiket-')) claims[`tiket:${id.slice(6)}`] = 1
    else claims[`unit:${id}`] = 1
  }
  if (badges['penakluk-kana']) {
    claims['kana:hira'] = 1
    claims['kana:kata'] = 1
  }
  return claims
}
/** Sesi paling banyak dalam satu paw, untuk menandai semua sesi paw yang sudah selesai. */
const MAX_SESSIONS = 6

/**
 * Lemari versi 3 menjadi versi 4 (Ekonomi Koban bagian 5.2): saldo XP dibekukan jadi `legacy` sehingga saldo yang
 * terlihat sama persis, dan semua yang sudah selesai ditandai diklaim. Kartu pemberitahuan tampil sekali lagi.
 */
export function migrateKoban(
  closet: Closet,
  context: {
    xpTotal: number
    progress: ProgressDoc
    badges?: Readonly<Record<string, number | undefined>>
  },
): Closet {
  if (closet.migrated >= CLOSET_VERSION) return closet
  const rest = { ...closet }
  delete rest.seen
  return {
    ...rest,
    legacy: Math.max(0, Math.floor(context.xpTotal)),
    earned: 0,
    claims: claimsFromProgress(context.progress, context.badges),
    migrated: CLOSET_VERSION,
  }
}

/**
 * Menggabungkan lemari tamu ke lemari akun (keduanya sudah versi 4): saldo diambil yang terbesar, klaim
 * digabung, `today` dari tanggal terbaru, set yang dimiliki digabung.
 */
export function mergeClosets(base: Closet, other: Closet): Closet {
  const today =
    !base.today || (other.today && other.today.d > base.today.d)
      ? other.today
      : other.today && other.today.d === base.today.d
        ? { d: base.today.d, n: Math.max(base.today.n, other.today.n) }
        : base.today
  const wear = base.wear ?? other.wear
  const owned = { ...other.owned, ...base.owned }
  return {
    ...base,
    owned,
    ...(wear && owned[wear] ? { wear } : {}),
    spent: Math.max(base.spent, other.spent),
    bonus: Math.max(base.bonus, other.bonus),
    legacy: Math.max(base.legacy, other.legacy),
    earned: Math.max(base.earned, other.earned),
    claims: { ...other.claims, ...base.claims },
    ...(today ? { today } : {}),
    migrated: Math.max(base.migrated, other.migrated),
  }
}
