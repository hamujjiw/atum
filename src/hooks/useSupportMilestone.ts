import { useEffect, useState } from 'react'
import { parseSupportMilestone, type SupportMilestone } from '@/domain/supportMilestone'
import { hasSupabaseConfig } from '@/services/supabase/config'

type MilestoneService = typeof import('@/services/supabase/milestoneService')

interface CacheEntry {
  data: SupportMilestone
  at: number
}

interface MilestoneState {
  slug: string
  data: SupportMilestone | null
  settled: boolean
}

const DEFAULT_SLUG = 'mobile'
const CACHE_TTL_MS = 24 * 60 * 60 * 1000
const STORAGE_PREFIX = 'atum:support-milestone:'

const memoryCache = new Map<string, CacheEntry>()
const inFlight = new Map<string, Promise<SupportMilestone | null>>()

function readCache(slug: string, now = Date.now()): CacheEntry | null {
  const cached = memoryCache.get(slug)
  if (cached) {
    if (now >= cached.at && now - cached.at < CACHE_TTL_MS) return cached
    memoryCache.delete(slug)
  }
  if (typeof window === 'undefined') return null
  const key = `${STORAGE_PREFIX}${slug}`
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { data?: unknown; at?: unknown }
    const at = parsed?.at
    const data = parseSupportMilestone(parsed?.data)
    if (
      typeof at !== 'number' ||
      !Number.isFinite(at) ||
      now < at ||
      now - at >= CACHE_TTL_MS ||
      !data ||
      data.slug !== slug
    ) {
      window.localStorage.removeItem(key)
      return null
    }
    const entry = { data, at }
    memoryCache.set(slug, entry)
    return entry
  } catch {
    return null
  }
}

function writeCache(slug: string, value: SupportMilestone, now = Date.now()): void {
  const data = parseSupportMilestone(value)
  if (!data) return
  const entry = { data, at: now }
  memoryCache.set(slug, entry)
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${slug}`, JSON.stringify(entry))
  } catch {
    // Abaikan bila localStorage penuh atau diblokir (mis. mode privat Safari).
  }
}

function initialMilestoneState(slug: string): MilestoneState {
  const cached = readCache(slug)
  return cached ? { slug, data: cached.data, settled: true } : { slug, data: null, settled: false }
}

/**
 * Mengambil ringkasan milestone publik lebih awal lewat REST tanpa membuka kanal Realtime,
 * agar halaman `/feed-atum` tampil di frame pertama saat pengguna mengetuk ajakan. Dilewati selama simpanan 24 jam
 * terakhir masih ada, karena halamannya sendiri selalu memuat angka terbaru saat dibuka.
 */
export function prefetchSupportMilestone(slug = DEFAULT_SLUG): void {
  if (typeof window === 'undefined' || !hasSupabaseConfig) return
  if (readCache(slug) || inFlight.has(slug)) return
  const startedAt = Date.now()
  const request = import('@/services/supabase/milestoneService')
    .then((mod) => mod.fetchSupportMilestone(slug))
    .then((next) => {
      const existing = memoryCache.get(slug)
      if (next && (!existing || existing.at < startedAt)) writeCache(slug, next)
      return next
    })
    .catch(() => null)
    .finally(() => {
      inFlight.delete(slug)
    })
  inFlight.set(slug, request)
}

/**
 * Memuat dan mengikuti pembaruan langsung ringkasan milestone dukungan hanya saat komponen terpasang
 * dan tab terlihat, agar kanal Realtime tidak terbuka di layar lain atau saat tab di latar belakang.
 */
export function useSupportMilestoneState(slug = DEFAULT_SLUG): {
  milestone: SupportMilestone | null
  loading: boolean
} {
  const [state, setState] = useState<MilestoneState>(() => initialMilestoneState(slug))

  useEffect(() => {
    let alive = true
    let service: MilestoneService | null = null
    let unsubscribe: (() => void) | null = null
    let fetchSeq = 0

    const apply = (next: SupportMilestone | null) => {
      if (!alive) return
      if (next) {
        writeCache(slug, next)
        setState({ slug, data: next, settled: true })
        return
      }
      setState((prev) =>
        prev.slug === slug
          ? prev.settled
            ? prev
            : { ...prev, settled: true }
          : { slug, data: readCache(slug)?.data ?? null, settled: true },
      )
    }

    const disconnect = () => {
      if (!unsubscribe) return
      const stop = unsubscribe
      unsubscribe = null
      try {
        stop()
      } catch {
        // Abaikan galat saat melepas langganan.
      }
    }

    const connect = () => {
      if (!alive || !service || unsubscribe) return
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return
      try {
        unsubscribe = service.subscribeSupportMilestone(slug, (next) => {
          // Pembaruan Realtime membatalkan hasil fetch lama yang mungkin selesai belakangan.
          fetchSeq += 1
          apply(next)
        })
      } catch {
        unsubscribe = null
      }
    }

    const refresh = async (reuseInFlight = false) => {
      if (!alive || !service) return
      const seq = ++fetchSeq
      try {
        const pending = reuseInFlight ? inFlight.get(slug) : undefined
        const next = await (pending ?? service.fetchSupportMilestone(slug))
        if (seq === fetchSeq) apply(next)
      } catch {
        // Pertahankan nilai terakhir yang valid saat muat ulang sementara gagal.
        if (seq === fetchSeq) apply(null)
      }
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        connect()
        void refresh()
      } else {
        disconnect()
      }
    }

    const handleOnline = () => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        connect()
        void refresh()
      }
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibility)
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('online', handleOnline)
    }

    void import('@/services/supabase/milestoneService')
      .then((mod) => {
        if (!alive) return
        service = mod
        connect()
        void refresh(true)
      })
      .catch(() => {
        // Bila potongan gagal dimuat (mis. offline), tampilkan /feed-atum tanpa kartu milestone.
        apply(null)
      })

    return () => {
      alive = false
      disconnect()
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibility)
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline)
      }
    }
  }, [slug])

  const current = state.slug === slug ? state : initialMilestoneState(slug)
  return {
    milestone: current.data,
    loading: hasSupabaseConfig && !current.data && !current.settled,
  }
}

export function useSupportMilestone(slug = DEFAULT_SLUG): SupportMilestone | null {
  return useSupportMilestoneState(slug).milestone
}
