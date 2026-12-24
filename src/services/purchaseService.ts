import { TERMS_VERSION, type PlanChoice, type Purchase, type PurchaseStatus } from '@/domain/plans'
import { accessStore } from './accessStore'
import { localeService } from './local/localeService'
import { store } from './local/store'
import { isMobileBuild } from './platform'
import { supabase } from './supabase/client'

/** Dimuat malas bersama layar paket, bukan bagian muat pertama. */

export type StartResult = { url: string } | { error: string }

/** Alamat bayar hanya dibuka kalau benar halaman DOKU. */
const isCheckout = (value: unknown): value is string => {
  if (typeof value !== 'string') return false
  try {
    const { protocol, hostname } = new URL(value)
    return protocol === 'https:' && hostname.endsWith('.doku.com')
  } catch {
    return false
  }
}

async function call(body: Record<string, unknown>): Promise<Record<string, unknown>> {
  if (!supabase) return { error: 'other' }
  const { data, error } = await supabase.functions.invoke('bayar', { body })
  if (!error) return (data ?? {}) as Record<string, unknown>
  const answer: unknown = await (error.context as Response | undefined)?.json?.().catch(() => null)
  return { error: (answer as { error?: string } | null)?.error ?? 'other' }
}

/** Tagihan yang pembelinya baru kembali dari halaman bayar, dan sampai kapan masih disebut diproses. */
const processing = new Map<string, number>()
const PROCESSING_MS = 75_000

let recovering: Promise<boolean> | null = null

async function mine(): Promise<Purchase[]> {
  const { data, error } = (await supabase?.rpc('purchase_mine')) ?? { data: [], error: null }
  if (error) throw error
  return data as unknown as Purchase[]
}

export const purchaseService = {
  /** Aplikasi dari toko tidak boleh menjual lewat pembayaran luar. */
  available: supabase !== null && !isMobileBuild,

  async start({ kind, months }: PlanChoice): Promise<StartResult> {
    const answer = await call({
      kind,
      months,
      terms: TERMS_VERSION,
      locale: localeService.locale,
    }).catch(() => ({}) as Record<string, unknown>)
    if (isCheckout(answer.url)) return { url: answer.url }
    return { error: typeof answer.error === 'string' ? answer.error : 'other' }
  },

  setProcessing(invoice: string, on: boolean) {
    if (on) processing.set(invoice, Date.now() + PROCESSING_MS)
    else processing.delete(invoice)
  },
  isProcessing: (invoice: string) => (processing.get(invoice) ?? 0) > Date.now(),

  open(url: string) {
    window.location.assign(url)
  },

  /** Tagihan yang tidak dibayar sampai lewat waktu tidak ditampilkan. */
  async list(): Promise<Purchase[]> {
    return (await mine()).filter(({ status, url }) => status !== 'pending' || url !== null)
  },

  /** Tanya langsung ke penyedia untuk pembayaran yang kabarnya belum sampai: satu nomor, atau semua yang menunggu. */
  async check(invoice?: string): Promise<PurchaseStatus | null> {
    const { status } = await call({ action: 'check', invoice })
    return (status as PurchaseStatus | undefined) ?? null
  },

  /** Pembayaran yang sudah masuk tetapi kabarnya hilang diaktifkan di sini. `true` kalau ada yang berubah. */
  recover(): Promise<boolean> {
    recovering ??= (async () => {
      const list = await mine().catch(() => [])
      if (!list.some(({ status }) => status === 'pending')) return false
      const status = await purchaseService.check().catch(() => null)
      if (status === null || status === 'pending') return false
      await purchaseService.refreshAccess().catch(() => undefined)
      return true
    })().finally(() => {
      recovering = null
    })
    return recovering
  },

  /** Ambil hak akses terbaru tanpa menunggu sinkron berikutnya. */
  async refreshAccess() {
    const { uid } = store.getState().auth
    if (!supabase || !uid) return
    const { data } = await supabase.rpc('access_mine')
    if (store.getState().auth.uid === uid) accessStore.put(uid, data)
  },
}
