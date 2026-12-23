import { useSyncExternalStore } from 'react'
import { dayPart } from '@/domain/dates'

const DARK = '(prefers-color-scheme: dark)'

/** Pemandangan musim memakai versi malam dari pukul 18.00 sampai 04.00, dan sepanjang hari di tema gelap. */
function readNight(): boolean {
  const theme = document.documentElement.dataset.theme
  if (theme === 'dark' || (theme !== 'light' && window.matchMedia(DARK).matches)) return true
  const part = dayPart(Date.now())
  return part === 'evening' || part === 'night'
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  const query = window.matchMedia(DARK)
  query.addEventListener('change', onChange)
  const timer = window.setInterval(onChange, 60_000)
  return () => {
    observer.disconnect()
    query.removeEventListener('change', onChange)
    window.clearInterval(timer)
  }
}

export function useSceneNight(): boolean {
  return useSyncExternalStore(subscribe, readNight)
}
