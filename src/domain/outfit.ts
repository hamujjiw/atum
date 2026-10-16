/**
 * Pakaian kucing di obrolan, sesuai tempat dan peran: jas di kantor, seragam murid, kemeja guru, celemek
 * pegawai toko, jas putih dokter, rompi petugas. Koper bukan pakaian, tapi barang bawaan di samping kucing.
 * Terpisah dari kostum puzzle: tidak dimiliki, tidak disimpan, dan hanya dipakai selama obrolan.
 */
export const OUTFITS = [
  'jas',
  'seragam',
  'kemeja',
  'celemek',
  'jas-putih',
  'petugas',
  'koper',
] as const
export type OutfitId = (typeof OUTFITS)[number]
export type WearableOutfit = Exclude<OutfitId, 'koper'>

export const isOutfit = (value: unknown): value is OutfitId =>
  typeof value === 'string' && (OUTFITS as readonly string[]).includes(value)

export const isWearable = (outfit: OutfitId | undefined): outfit is WearableOutfit =>
  outfit !== undefined && outfit !== 'koper'
