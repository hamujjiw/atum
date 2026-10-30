/**
 * Penampilan kucing pengguna. Karakter (Atum, Miko, Ace, Mochi) hanya menentukan sifat dan geraknya;
 * corak, warna, mata, dan bentuk dipilih bebas supaya pengguna bisa membuat ulang kucingnya sendiri.
 * Corak `asli` memakai penampilan karakternya tanpa perubahan.
 */
export const PATTERN_IDS = [
  'asli',
  'polos',
  'tabby',
  'tutul',
  'bicolor',
  'tuxedo',
  'telon',
  'kembang',
  'siam',
] as const
export type PatternId = (typeof PATTERN_IDS)[number]

export const COLOR_IDS = [
  'putih',
  'krem',
  'oranye',
  'cokelat',
  'abu',
  'hitam',
  'perak',
  'emas',
] as const
export type ColorId = (typeof COLOR_IDS)[number]

export const EYE_IDS = ['asli', 'tembaga', 'emas', 'hijau', 'biru'] as const
export type EyeId = (typeof EYE_IDS)[number]

export const COAT_IDS = ['pendek', 'panjang'] as const
export type CoatId = (typeof COAT_IDS)[number]
export const EAR_IDS = ['tegak', 'lipat'] as const
export type EarId = (typeof EAR_IDS)[number]
export const TAIL_IDS = ['panjang', 'pendek'] as const
export type TailId = (typeof TAIL_IDS)[number]

export interface CatLook {
  pattern: PatternId
  color: ColorId
  eyes: EyeId
  coat: CoatId
  ears: EarId
  tail: TailId
}

export const DEFAULT_LOOK: CatLook = {
  pattern: 'asli',
  color: 'abu',
  eyes: 'asli',
  coat: 'pendek',
  ears: 'tegak',
  tail: 'panjang',
}
/** Penampilan awal di pembuat kucing untuk pengguna baru: belang macan abu, kucing kampung paling umum. */
export const STARTER_LOOK: CatLook = { ...DEFAULT_LOOK, pattern: 'tabby', color: 'abu' }
export const CAT_NAME_MAX = 14

/**
 * Warna yang cocok untuk tiap corak, sesuai warna kucing sungguhan. Telon dan kembang memakai pasangan
 * warna: oranye atau hitam untuk versi klasik, krem atau abu untuk versi pudar.
 */
export const PATTERN_COLORS: Record<Exclude<PatternId, 'asli'>, readonly ColorId[]> = {
  polos: ['putih', 'krem', 'oranye', 'cokelat', 'abu', 'hitam'],
  tabby: ['cokelat', 'oranye', 'abu', 'perak', 'krem'],
  tutul: ['emas', 'perak', 'krem'],
  bicolor: ['hitam', 'abu', 'oranye', 'cokelat', 'krem'],
  tuxedo: ['hitam', 'abu'],
  telon: ['oranye', 'krem'],
  kembang: ['hitam', 'abu'],
  siam: ['cokelat', 'abu', 'oranye'],
}

export const colorOptions = (pattern: PatternId): readonly ColorId[] =>
  pattern === 'asli' ? [] : PATTERN_COLORS[pattern]

/** Warna pengganti terdekat, dipakai kalau corak baru tidak punya warna yang dipilih. */
const NEAREST_COLORS: Record<ColorId, readonly ColorId[]> = {
  putih: ['krem', 'perak', 'abu'],
  krem: ['putih', 'emas', 'oranye'],
  oranye: ['krem', 'emas', 'cokelat'],
  cokelat: ['emas', 'oranye', 'krem', 'hitam'],
  abu: ['perak', 'hitam', 'krem'],
  hitam: ['abu', 'cokelat'],
  perak: ['abu', 'putih', 'krem'],
  emas: ['oranye', 'krem', 'cokelat'],
}

/** Mengganti corak sambil mempertahankan warna, atau warna terdekat kalau corak itu tidak memilikinya. */
export function withPattern(look: CatLook, pattern: PatternId): CatLook {
  const colors = colorOptions(pattern)
  if (!colors.length || colors.includes(look.color)) return { ...look, pattern }
  const near = NEAREST_COLORS[look.color].find((color) => colors.includes(color))
  return { ...look, pattern, color: near ?? colors[0]! }
}

const pick = <T extends string>(ids: readonly T[], value: unknown, fallback: T): T =>
  ids.find((id) => id === value) ?? fallback

/** Membaca pilihan yang tersimpan; yang tidak dikenal diganti bawaan. */
export function normalizeLook(look: Partial<CatLook> | null | undefined): CatLook {
  const pattern = pick(PATTERN_IDS, look?.pattern, DEFAULT_LOOK.pattern)
  const colors = colorOptions(pattern)
  return {
    pattern,
    color: colors.length ? pick(colors, look?.color, colors[0]!) : DEFAULT_LOOK.color,
    eyes: pick(EYE_IDS, look?.eyes, DEFAULT_LOOK.eyes),
    coat: pick(COAT_IDS, look?.coat, DEFAULT_LOOK.coat),
    ears: pick(EAR_IDS, look?.ears, DEFAULT_LOOK.ears),
    tail: pick(TAIL_IDS, look?.tail, DEFAULT_LOOK.tail),
  }
}

export const isDefaultLook = (look: CatLook) =>
  look.pattern === 'asli' &&
  look.eyes === 'asli' &&
  look.coat === 'pendek' &&
  look.ears === 'tegak' &&
  look.tail === 'panjang'

/** Nama yang ditulis pengguna, dirapikan; kosong berarti memakai nama karakternya. */
export const cleanCatName = (value: string) =>
  value.replace(/\s+/g, ' ').trim().slice(0, CAT_NAME_MAX)
