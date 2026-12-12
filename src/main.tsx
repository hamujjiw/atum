import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { isDashboardHost } from './domain/adminDashboardHost'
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

// Render pertama hanya menunggu kode aplikasi. Indeks suara (sekitar 1,7 MB) mulai diambil bersamaan, tapi ditunggu
// rute sesi lewat `voiceGate` di router dan oleh useDueReview, bukan di sini, supaya layar pertama tidak tertahan.
// scripts/check-first-load.mjs menjaga muatan sebelum render pertama tetap di bawah batas.
// Dashboard admin tidak memutar suara, jadi indeks suara tidak perlu diambil di sana.
if (!isDashboardHost()) void import('./services/local/voicePack')
const { default: Entry } = await (__MAINTENANCE_LOCK__
  ? import('./app/Maintenance')
  : import('./app/NormalApp'))

createRoot(root).render(
  <StrictMode>
    <Entry />
  </StrictMode>,
)
