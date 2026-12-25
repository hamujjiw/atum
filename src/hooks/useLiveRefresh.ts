import { useEffect, useEffectEvent } from 'react'

/**
 * Menjalankan `refresh` sekarang, tiap `every` milidetik, dan saat pengguna kembali ke halaman ini. Berhenti selama
 * halamannya tersembunyi, jadi tab yang ditinggal tidak terus bertanya ke server.
 */
export function useLiveRefresh(active: boolean, every: number, refresh: () => void) {
  const run = useEffectEvent(() => {
    if (document.visibilityState === 'visible') refresh()
  })
  useEffect(() => {
    if (!active) return
    const tick = () => run()
    tick()
    const timer = window.setInterval(tick, every)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [active, every])
}
