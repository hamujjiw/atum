import { useEffect } from 'react'
import {
  rewardPresentationActive,
  rewardPresentationJustEnded,
} from '@/hooks/useRewardPresentation'
import { overlayOpen, popupTurnTaken, takePopupTurn } from '@/lib/popupTurn'

/** Tab utama tempat ajakan boleh muncul (bukan di tengah pelajaran, ujian, atau layar satu langkah). */
export const PROMPT_ROUTES = new Set(['/belajar', '/kana', '/ulangan', '/kata', '/profil'])

/**
 * Menunggu saat yang tenang (tab terlihat, tidak ada hadiah yang sedang tampil, tidak ada dialog lain terbuka),
 * lalu memanggil `take`. Kalau `take` mengembalikan true, `onOpen` dipanggil.
 */
export function useQuietPrompt(
  enabled: boolean,
  take: () => boolean,
  onOpen: () => void,
  deps: unknown[],
) {
  useEffect(() => {
    if (!enabled) return
    let timer: number
    const blocked = () =>
      rewardPresentationActive() || document.visibilityState !== 'visible' || overlayOpen()
    const delay = rewardPresentationJustEnded() ? 75 : 1000
    let wasBlocked: boolean | undefined
    const attempt = () => {
      if (blocked()) return
      if (popupTurnTaken()) {
        timer = window.setTimeout(attempt, delay)
        return
      }
      if (!take()) return
      takePopupTurn()
      onOpen()
    }
    const reconsider = () => {
      const waiting = blocked()
      if (waiting === wasBlocked) return
      wasBlocked = waiting
      window.clearTimeout(timer)
      if (waiting) return
      timer = window.setTimeout(attempt, delay)
    }
    const observer = new MutationObserver(reconsider)
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['open', 'data-overlay-open'],
    })
    document.addEventListener('visibilitychange', reconsider)
    reconsider()
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', reconsider)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps])
}
