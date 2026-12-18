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
if (!import.meta.env.VITE_MEMORY_ROUTER) {
  try {
    const current = new URL(location.href)
    if (current.searchParams.has('_r')) {
      current.searchParams.delete('_r')
      history.replaceState(history.state, '', current.pathname + current.search + current.hash)
    }
  } catch {
    // Abaikan bila history.replaceState diblokir browser.
  }
}
if (!isDashboardHost()) initInstallPrompt()

const RELOAD_KEY = 'atum:reload-after-deploy'
const APP_CACHE_RE = /^atum-v\d+(?:-|$)|^atum-runtime-v\d+$/
let reloading = false

/** Muat ulang sekali setelah deploy baru mengganti potongan kode; pertahankan cache aplikasi saat offline. */
function reloadOnceAfterDeploy(): boolean {
  if (reloading) return true
  if (navigator.onLine === false) return false
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0)
    if (Date.now() - last < 10_000) return false
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
  } catch {
    return false
  }
  reloading = true
  location.reload()
  return true
}

function isEnglishBoot(): boolean {
  try {
    const saved = localStorage.getItem('atum:lang')
    if (saved === 'id') return false
    if (saved === 'en') return true
    if (localStorage.getItem('atum:v1') !== null) return false
  } catch {
    // Penyimpanan diblokir: ikuti atribut lang dokumen.
  }
  return document.documentElement.lang === 'en'
}

function bootErrorCode(error: unknown): string {
  if (navigator.onLine === false) return 'offline'
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
  if (/preload css|stylesheet/i.test(message)) return 'css'
  if (
    /dynamically imported module|importing a module script failed|chunkloaderror|mime type|text\/html|failed to fetch/i.test(
      message,
    )
  ) {
    return 'chunk'
  }
  if (/timeout|abort/i.test(message)) return 'timeout'
  if (error instanceof Error && error.name) {
    const clean = error.name.replace(/[^A-Za-z0-9_]/g, '').slice(0, 24)
    if (clean && clean !== 'Error') return clean
  }
  return 'unknown'
}

/**
 * Lepas service worker dan bersihkan cache bundel lama saat pengguna menekan muat ulang manual dari layar gagal
 * muat. Progres (`localStorage`) dan cache klip suara (`atum-voice-clips-v1`) tetap dipertahankan.
 */
async function resetAppCachesForReload(): Promise<void> {
  if (navigator.onLine === false) return
  const tasks: Promise<unknown>[] = []
  if (!import.meta.env.VITE_MEMORY_ROUTER && 'serviceWorker' in navigator) {
    tasks.push(
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => Promise.allSettled(regs.map((reg) => reg.unregister())))
        .catch(() => undefined),
    )
  }
  if ('caches' in window && typeof caches.keys === 'function') {
    tasks.push(
      caches
        .keys()
        .then((keys) =>
          Promise.allSettled(
            keys.filter((key) => APP_CACHE_RE.test(key)).map((k) => caches.delete(k)),
          ),
        )
        .catch(() => undefined),
    )
  }
  if (tasks.length === 0) return
  await Promise.race([
    Promise.allSettled(tasks),
    new Promise<void>((resolve) => window.setTimeout(resolve, 2500)),
  ])
}

function showBootRetry(container: HTMLElement, error: unknown) {
  const en = isEnglishBoot()
  const code = bootErrorCode(error)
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
  btn.addEventListener('click', () => {
    if (btn.disabled) return
    btn.disabled = true
    btn.style.opacity = '0.72'
    btn.style.cursor = 'wait'
    btn.textContent = en ? 'Reloading...' : 'Memuat ulang...'
    try {
      sessionStorage.removeItem(RELOAD_KEY)
    } catch {
      // Abaikan bila sessionStorage diblokir.
    }
    void resetAppCachesForReload().finally(() => {
      try {
        const next = new URL(location.href)
        next.searchParams.set('_r', String(Date.now()))
        location.replace(next.toString())
      } catch {
        location.reload()
      }
    })
  })
  const detail = document.createElement('p')
  detail.dataset.bootErrorCode = code
  detail.textContent = en ? `Code: ${code}` : `Kode: ${code}`
  detail.style.margin = '0'
  detail.style.fontSize = '12px'
  detail.style.opacity = '0.65'
  box.append(msg, btn, detail)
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
} catch (error) {
  console.error('[atum] boot failed:', error)
  if (!reloadOnceAfterDeploy()) showBootRetry(root, error)
}
