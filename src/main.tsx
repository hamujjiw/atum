import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/plus-jakarta-sans/latin-600.css'
import '@fontsource/plus-jakarta-sans/latin-700.css'
import '@fontsource/plus-jakarta-sans/latin-800.css'
import './styles/reset.css'
import './styles/tokens.css'
import './styles/global.css'

const root = document.getElementById('root')
if (!root) throw new Error('Elemen #root tidak ditemukan')

// Service worker hanya di build produksi biasa: tidak di npm run dev dan tidak di pratinjau artifact (router memori),
// yang tidak punya alamat situs sendiri.
if (import.meta.env.PROD && !import.meta.env.VITE_MEMORY_ROUTER && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

// Tab yang masih memuat versi lama meminta potongan kode yang sudah dihapus setelah deploy baru. Muat ulang sekali
// supaya mendapat versi terbaru; jeda 10 detik mencegah muat ulang berulang kalau berkasnya memang rusak.
window.addEventListener('vite:preloadError', (event) => {
  const key = 'atum:reload-after-deploy'
  try {
    const last = Number(sessionStorage.getItem(key) ?? 0)
    if (Date.now() - last < 10_000) return
    sessionStorage.setItem(key, String(Date.now()))
  } catch {
    return
  }
  event.preventDefault()
  location.reload()
})

// Indeks suara diambil bersamaan dengan kode aplikasi; soal yang memilih bentuknya dari ada tidaknya rekaman
// membutuhkannya sejak render pertama.
const [{ default: Entry }] = await Promise.all([
  __MAINTENANCE_LOCK__ ? import('./app/Maintenance') : import('./app/NormalApp'),
  import('./services/local/voicePack').then(({ voiceReady }) => voiceReady),
])

createRoot(root).render(
  <StrictMode>
    <Entry />
  </StrictMode>,
)
