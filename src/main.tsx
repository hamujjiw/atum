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

const { default: Entry } = __MAINTENANCE_LOCK__
  ? await import('./app/Maintenance')
  : await import('./app/NormalApp')

createRoot(root).render(
  <StrictMode>
    <Entry />
  </StrictMode>,
)
