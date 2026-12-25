/** Paket berbayar: Pass berbatas waktu; Maneki selamanya. Isinya sama, semua Paw yang sudah rilis. */
export const PLAN_KINDS = ['pass', 'maneki'] as const
export type PlanKind = (typeof PLAN_KINDS)[number]

/** Harga paket (keputusan pemilik, 22 Desember 2026), dalam rupiah. Sekali bayar, tanpa perpanjangan otomatis. */
export const PASS_OPTIONS = [
  { months: 1, price: 19_000 },
  { months: 3, price: 49_000 },
  { months: 12, price: 99_000 },
] as const

/** Maneki berlaku selamanya. Batas slotnya dijaga server (`_maneki_slots`). */
export const MANEKI_PRICE = 49_000
export const MANEKI_SLOTS = 100

/** Versi syarat pembelian yang disetujui pembeli. Naikkan setiap kali `terms` di `src/strings/plans.ts` berubah. */
export const TERMS_VERSION = '2026-12-25'

export interface PlanChoice {
  kind: PlanKind
  /** Null untuk Maneki. */
  months: number | null
  price: number
}

/** Pilihan dari alamat `/beli/bayar?paket=`: `maneki` atau `pass-1`, `pass-3`, `pass-12`. */
export function planChoice(id: string | null): PlanChoice | null {
  if (id === 'maneki') return { kind: 'maneki', months: null, price: MANEKI_PRICE }
  const option = PASS_OPTIONS.find(({ months }) => id === `pass-${months}`)
  return option ? { kind: 'pass', months: option.months, price: option.price } : null
}

/** Sama dengan penjumlahan bulan di server: 31 Januari ditambah sebulan menjadi hari terakhir Februari. */
export function addMonths(at: number, months: number): number {
  const date = new Date(at)
  const day = date.getDate()
  date.setDate(1)
  date.setMonth(date.getMonth() + months)
  date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()))
  return date.getTime()
}

export const PURCHASE_STATUSES = ['pending', 'paid', 'attention', 'refunded'] as const
export type PurchaseStatus = (typeof PURCHASE_STATUSES)[number]

export interface Purchase {
  invoice: string
  kind: PlanKind
  months: number | null
  price: number
  /** `attention`: uangnya masuk tetapi paketnya tidak bisa diaktifkan. */
  status: PurchaseStatus
  createdAt: string
  paidAt: string | null
  /** Halaman bayar yang masih berlaku, hanya untuk yang belum dibayar. */
  url: string | null
  /** Batas pengembalian dana tanpa alasan; null kalau sudah tidak berhak. */
  refundUntil: string | null
}
