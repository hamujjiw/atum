import { useEffect, useState } from 'react'
import type { SupportMilestone } from '@/domain/supportMilestone'

type MilestoneService = typeof import('@/services/supabase/milestoneService')

/**
 * Memuat dan mengikuti pembaruan langsung ringkasan milestone dukungan hanya saat komponen terpasang
 * dan tab terlihat, agar kanal Realtime tidak terbuka di layar lain atau saat tab di latar belakang.
 */
export function useSupportMilestone(slug = 'mobile'): SupportMilestone | null {
  const [state, setState] = useState<{ slug: string; data: SupportMilestone } | null>(null)

  useEffect(() => {
    let alive = true
    let service: MilestoneService | null = null
    let unsubscribe: (() => void) | null = null
    let fetchSeq = 0

    const apply = (next: SupportMilestone | null) => {
      if (!alive || !next) return
      setState({ slug, data: next })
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

    const refresh = async () => {
      if (!alive || !service) return
      const seq = ++fetchSeq
      try {
        const next = await service.fetchSupportMilestone(slug)
        if (seq === fetchSeq) apply(next)
      } catch {
        // Pertahankan nilai terakhir yang valid saat muat ulang sementara gagal.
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
        void refresh()
      })
      .catch(() => {
        // Bila potongan gagal dimuat (mis. offline), tampilkan /feed-atum tanpa kartu milestone.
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

  return state?.slug === slug ? state.data : null
}
