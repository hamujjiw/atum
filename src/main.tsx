import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { scheduleStaleVoiceReload } from './lib/staleVoiceReload'
import { isDashboardHost } from './domain/adminDashboardHost'
import { initInstallPrompt } from './hooks/useInstallPrompt'
import '@fontsource/plus-jakarta-sans/latin-600.css'
import '@fontsource/plus-jakarta-sans/latin-700.css'
import '@fontsource/plus-jakarta-sans/latin-800.css'
import './styles/reset.css'
import './styles/tokens.css'
import './styles/global.css'

const root = document.getElementById('root')
if (!root) throw new Error('Elemen #root tidak ditemukan')
if (!isDashboardHost()) initInstallPrompt()

const RELOAD_KEY = 'atum:reload-after-deploy'

/** Muat ulang sekali setelah deploy baru mengganti potongan kode; pertahankan cache aplikasi saat offline. */
function reloadOnceAfterDeploy(): boolean {
  if (navigator.onLine === false) return false
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0)
    if (Date.now() - last < 10_000) return false
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
  } catch {
    return false
  }
  location.reload()
  return true
}

function showBootRetry(container: HTMLElement) {
  const en = document.documentElement.lang === 'en'
  container.replaceChildren()
  const box = document.createElement('div')
  box.className = 'boot'
  box.style.flexDirection = 'column'
  box.style.gap = '14px'
  box.style.padding = '24px'
  box.style.textAlign = 'center'
  const msg = document.createElement('p')
  msg.textContent = en ? 'Could not finish loading atum.' : 'Gagal memuat halaman atum.'
  msg.style.margin = '0'
  msg.style.fontWeight = '700'
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.textContent = en ? 'Reload' : 'Muat ulang'
  btn.style.padding = '10px 20px'
  btn.style.borderRadius = '14px'
  btn.style.border = '0'
  btn.style.background = '#2f57b8'
  btn.style.color = '#fff'
  btn.style.fontWeight = '800'
  btn.style.cursor = 'pointer'
  btn.addEventListener('click', () => location.reload())
  box.append(msg, btn)
  container.append(box)
}

// Service worker hanya di build produksi biasa: tidak di npm run dev dan tidak di pratinjau artifact (router memori),
// yang tidak punya alamat situs sendiri.
if (import.meta.env.PROD && !import.meta.env.VITE_MEMORY_ROUTER && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

// Tab yang masih memuat versi lama meminta potongan kode yang sudah dihapus setelah deploy baru. Muat ulang sekali
// supaya mendapat versi terbaru; jeda 10 detik mencegah muat ulang berulang kalau berkasnya memang rusak.
// Jangan panggil event.preventDefault(): di Vite 8, mencegah error membuat impor selesai sebagai undefined
// dan sempat memicu TypeError sebelum halaman sempat dimuat ulang.
window.addEventListener('vite:preloadError', () => {
  reloadOnceAfterDeploy()
})

// Berkas suara berhash (index.json / voice-*.bin) yang sudah terhapus setelah deploy baru dibalas fallback
// HTML oleh Cloudflare Workers; muat ulang sekali di build produksi (ditunda bila sedang di tengah sesi aktif)
// agar suara tidak bisu diam-diam tanpa membuang jawaban yang belum tersimpan.
if (import.meta.env.PROD) {
  const onStaleVoice = () => {
    scheduleStaleVoiceReload(window.location.pathname, reloadOnceAfterDeploy)
  }
  window.addEventListener('atum:stale-voice-asset', onStaleVoice)
  if (!import.meta.env.VITE_MEMORY_ROUTER && 'serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (event) => {
      if ((event.data as { type?: string } | null)?.type === 'atum:stale-voice-asset') {
        onStaleVoice()
      }
    })
  }
}

// Render pertama hanya menunggu kode aplikasi. Indeks suara (sekitar 1,7 MB) mulai diambil setelah render pertama
// supaya tidak berebut jaringan dengan bundel aplikasi saat layar pembuka tampil.
// scripts/check-first-load.mjs menjaga muatan sebelum render pertama tetap di bawah batas.
try {
  const { default: Entry } = await (__MAINTENANCE_LOCK__
    ? import('./app/Maintenance')
    : import('./app/NormalApp'))

  createRoot(root).render(
    <StrictMode>
      <Entry />
    </StrictMode>,
  )

  if (!isDashboardHost()) {
    window.setTimeout(() => {
      void import('./services/local/voicePack')
    }, 0)
  }
} catch {
  if (!reloadOnceAfterDeploy()) showBootRetry(root)
}
