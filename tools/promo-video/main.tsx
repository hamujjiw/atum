import { createRoot } from 'react-dom/client'
import '@fontsource/plus-jakarta-sans/latin-600.css'
import '@fontsource/plus-jakarta-sans/latin-700.css'
import '@fontsource/plus-jakarta-sans/latin-800.css'
import '@/styles/reset.css'
import '@/styles/tokens.css'
import '@/styles/global.css'
import './promo.css'
import { Promo } from './Promo'

const root = document.getElementById('root')
if (!root) throw new Error('Elemen #root tidak ditemukan')

// Tanpa StrictMode: semua animasi harus dibuat sekali supaya render.mjs bisa memutarnya ke detik mana pun.
createRoot(root).render(<Promo />)

/** Dipanggil render.mjs: hentikan semua animasi CSS dan putar ke detik `t`. */
declare global {
  interface Window {
    seek: (t: number) => void
  }
}
window.seek = (t) => {
  for (const animation of document.getAnimations()) {
    // Elemen di dalam [data-clock] memakai jam yang digeser, supaya gerak diam kucing jatuh di detik yang diinginkan.
    const target = (animation.effect as KeyframeEffect | null)?.target
    const clock = target?.closest<HTMLElement>('[data-clock]')
    animation.pause()
    animation.currentTime = (t - Number(clock?.dataset.clock ?? 0)) * 1000
  }
}
