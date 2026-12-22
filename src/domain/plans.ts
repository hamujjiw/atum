/** Paket berbayar: Pass berbatas waktu; Maneki dan Maneki Donatur selamanya. Isinya sama, semua Paw yang sudah rilis. */
export const PLAN_KINDS = ['pass', 'maneki', 'maneki-donatur'] as const
export type PlanKind = (typeof PLAN_KINDS)[number]

/** Harga paket (keputusan pemilik, 22 Desember 2026), dalam rupiah. Sekali bayar, tanpa perpanjangan otomatis. */
export const PASS_OPTIONS = [
  { months: 1, price: 19_000 },
  { months: 3, price: 49_000 },
  { months: 12, price: 99_000 },
] as const

/** Maneki berlaku selamanya. Batas slotnya dijaga server (`_maneki_slots`). */
export const MANEKI_PRICE = 49_000
export const MANEKI_SLOTS = 50
