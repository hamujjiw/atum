/**
 * Penampilan kucing pengguna. Karakter (Atum, Miko, Ace, Mochi) hanya menentukan sifat dan geraknya;
 * corak, warna, mata, dan bentuk dipilih bebas supaya pengguna bisa membuat ulang kucingnya sendiri.
 * Corak `asli` memakai penampilan karakternya tanpa perubahan.
 */
export const PATTERN_IDS = [
  'asli',
  'polos',
  'tabby',
  'bicolor',
  'tuxedo',
  'calico',
  'siam',
] as const
export type PatternId = (typeof PATTERN_IDS)[number]

export const COLOR_IDS = ['hitam', 'abu', 'oranye', 'krem', 'putih', 'cokelat'] as const
export type ColorId = (typeof COLOR_IDS)[number]

export const EYE_IDS = ['asli', 'kuning', 'hijau', 'biru'] as const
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
 * Warna yang cocok untuk tiap corak, hanya kombinasi yang umum di kucing kampung (lihat
 * docs/Riset_Penampilan_Kucing_atum.md). Oranye dan krem selalu berloreng, jadi tidak ada di polos.
 * Belang tiga hanya satu kombinasi: putih, oranye, dan hitam.
 */
const PATTERN_COLORS: Record<Exclude<PatternId, 'asli'>, readonly ColorId[]> = {
  polos: ['hitam', 'abu', 'putih'],
  tabby: ['abu', 'cokelat', 'oranye', 'krem'],
  bicolor: ['hitam', 'abu', 'oranye', 'krem'],
  tuxedo: ['hitam', 'abu'],
  calico: ['oranye'],
  siam: ['cokelat', 'abu'],
}

export const colorOptions = (pattern: PatternId): readonly ColorId[] =>
  pattern === 'asli' ? [] : PATTERN_COLORS[pattern]

/**
 * Warna mata yang mungkin. Mata biru hanya pada siam (selalu biru, tanpa pilihan `asli` ganda) dan kucing
 * putih polos; kucing lain bermata kuning atau hijau. `asli` adalah mata gaya karakter dan boleh pada corak
 * selain siam, begitu juga semua warna mata di corak asli karakter.
 */
export function eyeOptions(look: Pick<CatLook, 'pattern' | 'color'>): readonly EyeId[] {
  if (look.pattern === 'asli') return EYE_IDS
  if (look.pattern === 'siam') return ['biru']
  if (look.pattern === 'polos' && look.color === 'putih') return EYE_IDS
  return ['asli', 'kuning', 'hijau']
}

/** Warna pengganti terdekat, dipakai kalau corak baru tidak punya warna yang dipilih. */
const NEAREST_COLORS: Record<ColorId, readonly ColorId[]> = {
  hitam: ['abu', 'cokelat'],
  abu: ['hitam', 'cokelat', 'krem'],
  oranye: ['krem', 'cokelat'],
  krem: ['oranye', 'putih', 'abu'],
  putih: ['krem', 'abu'],
  cokelat: ['oranye', 'hitam', 'abu'],
}

/** Mata dibawa ke pilihan terdekat yang mungkin untuk corak dan warna itu. */
function fitEyes(look: CatLook): CatLook {
  const eyes = eyeOptions(look)
  if (eyes.includes(look.eyes)) return look
  return { ...look, eyes: eyes.includes('biru') ? 'biru' : 'kuning' }
}

/** Mengganti corak sambil mempertahankan warna, atau warna terdekat kalau corak itu tidak memilikinya. */
export function withPattern(look: CatLook, pattern: PatternId): CatLook {
  const colors = colorOptions(pattern)
  if (!colors.length || colors.includes(look.color)) return fitEyes({ ...look, pattern })
  const near = NEAREST_COLORS[look.color].find((color) => colors.includes(color))
  return fitEyes({ ...look, pattern, color: near ?? colors[0]! })
}

/** Mengganti warna; mata ikut disesuaikan (misalnya mata biru saat putih polos diganti hitam). */
export const withColor = (look: CatLook, color: ColorId): CatLook => fitEyes({ ...look, color })

/**
 * Nilai dari pilihan lama yang sudah dihapus, dipetakan ke pilihan terdekat: tutul jadi loreng, telon dan
 * kembang asem jadi belang tiga, perak jadi abu, emas jadi oranye, mata emas dan tembaga jadi kuning.
 */
const OLD_PATTERNS: Record<string, PatternId> = {
  tutul: 'tabby',
  telon: 'calico',
  kembang: 'calico',
}
const OLD_COLORS: Record<string, ColorId> = { perak: 'abu', emas: 'oranye' }
const OLD_EYES: Record<string, EyeId> = { emas: 'kuning', tembaga: 'kuning' }

const pick = <T extends string>(ids: readonly T[], value: unknown, fallback: T): T =>
  ids.find((id) => id === value) ?? fallback

/** Membaca pilihan yang tersimpan, termasuk nilai lama; yang tidak dikenal diganti bawaan. */
export function normalizeLook(
  look: Partial<Record<keyof CatLook, unknown>> | null | undefined,
): CatLook {
  const oldOr = <T>(map: Record<string, T>, value: unknown) =>
    typeof value === 'string' && Object.hasOwn(map, value) ? map[value] : value
  const pattern = pick(PATTERN_IDS, oldOr(OLD_PATTERNS, look?.pattern), DEFAULT_LOOK.pattern)
  const colors = colorOptions(pattern)
  const color = pick(COLOR_IDS, oldOr(OLD_COLORS, look?.color), DEFAULT_LOOK.color)
  const base: CatLook = {
    pattern,
    color,
    eyes: pick(EYE_IDS, oldOr(OLD_EYES, look?.eyes), DEFAULT_LOOK.eyes),
    coat: pick(COAT_IDS, look?.coat, DEFAULT_LOOK.coat),
    ears: pick(EAR_IDS, look?.ears, DEFAULT_LOOK.ears),
    tail: pick(TAIL_IDS, look?.tail, DEFAULT_LOOK.tail),
  }
  if (!colors.length) return { ...base, color: DEFAULT_LOOK.color }
  return withPattern(base, pattern)
}

/** Dua penampilan sama persis (dipakai untuk tahu apakah data lama perlu dimigrasi). */
export const sameLook = (a: object, b: CatLook) =>
  Object.keys(b).length === Object.keys(a).length &&
  (Object.keys(b) as (keyof CatLook)[]).every((key) => (a as Partial<CatLook>)[key] === b[key])

export const isDefaultLook = (look: CatLook) =>
  look.pattern === 'asli' &&
  look.eyes === 'asli' &&
  look.coat === 'pendek' &&
  look.ears === 'tegak' &&
  look.tail === 'panjang'

/** Nama yang ditulis pengguna, dirapikan; kosong berarti memakai nama karakternya. */
export const cleanCatName = (value: string) =>
  value.replace(/\s+/g, ' ').trim().slice(0, CAT_NAME_MAX)
