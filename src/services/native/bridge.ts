import { App } from '@capacitor/app'
import { SystemBars, SystemBarsStyle } from '@capacitor/core'
import { SplashScreen } from '@capacitor/splash-screen'
import { StatusBar, Style } from '@capacitor/status-bar'
import { nativePlatform } from '../platform'

const DARK_MEDIA = '(prefers-color-scheme: dark)'
const FALLBACK_LIGHT_BG = '#FAF7F0'
const FALLBACK_DARK_BG = '#111827'
const ALLOWED_DEEP_LINK_PATHS = ['/masuk/lanjut', '/masuk/sandi-baru']
const ROOT_PATHS = new Set(['/', '/mulai', '/belajar', '/ulangan', '/kana', '/kata', '/profil'])

let initialized = false

function readCssColor(root: HTMLElement, token: string, fallback: string): string {
  const value = window.getComputedStyle(root).getPropertyValue(token).trim()
  return /^#[0-9a-f]{6}$/i.test(value) ? value : fallback
}

function isDarkTheme(root: HTMLElement): boolean {
  const theme = root.dataset.theme
  if (theme === 'dark') return true
  if (theme === 'light') return false
  return Boolean(window.matchMedia?.(DARK_MEDIA).matches)
}

async function syncStatusBar() {
  const root = document.documentElement
  const dark = isDarkTheme(root)
  const bg = dark
    ? readCssColor(root, '--color-background', FALLBACK_DARK_BG)
    : readCssColor(root, '--color-background', FALLBACK_LIGHT_BG)
  try {
    await SystemBars.setStyle({
      style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
    })
  } catch {
    // Abaikan bila perangkat belum mendukung SystemBars.
  }
  try {
    await StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light })
  } catch {
    // Abaikan bila perangkat menolak perubahan gaya status bar.
  }
  try {
    await StatusBar.setBackgroundColor({ color: bg })
  } catch {
    // Android 15+ edge-to-edge mengabaikan backgroundColor status bar secara resmi.
  }
}

function parseDeepLink(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl)
    const path = parsed.pathname
    if (
      !ALLOWED_DEEP_LINK_PATHS.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))
    ) {
      return null
    }
    return `${path}${parsed.search}${parsed.hash}`
  } catch {
    return null
  }
}

/**
 * Inisialisasi lapisan native Capacitor (status bar dari token atum, safe area,
 * tombol back Android mengikuti router, tautan masuk/sandi-baru, dan penutupan splash).
 * Hanya dimuat malas pada build mobile (`mode === 'mobile'`).
 */
export async function initNativeShell(): Promise<void> {
  if (initialized || typeof window === 'undefined') return
  const platform = nativePlatform()
  if (platform === 'web') return
  initialized = true

  const root = document.documentElement
  root.dataset.native = platform

  await syncStatusBar()

  // Sinkronkan warna status bar setiap kali pengguna mengganti tema di Pengaturan.
  const observer = new MutationObserver(() => {
    void syncStatusBar()
  })
  observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] })

  const media = window.matchMedia?.(DARK_MEDIA)
  media?.addEventListener?.('change', () => {
    void syncStatusBar()
  })

  if (platform === 'android') {
    void App.addListener('backButton', ({ canGoBack }) => {
      const dialogs = document.querySelectorAll<HTMLDialogElement>('dialog[open]')
      const topDialog = dialogs[dialogs.length - 1]
      if (topDialog) {
        topDialog.close()
        return
      }
      // Tutup popover/overlay non-<dialog> yang terbuka (mis. LessonPopover, AppTour, lembar Surat).
      const roleDialogs = document.querySelectorAll<HTMLElement>('[role="dialog"]')
      const topRoleDialog = roleDialogs[roleDialogs.length - 1]
      if (topRoleDialog) {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        return
      }
      const exitTrigger = document.querySelector<HTMLButtonElement>(
        'button[data-native-back="exit"]',
      )
      if (exitTrigger && !exitTrigger.disabled) {
        exitTrigger.click()
        return
      }
      const atRoot = ROOT_PATHS.has(window.location.pathname)
      if (!atRoot) {
        if (canGoBack || window.history.length > 1) {
          window.history.back()
        } else {
          window.location.assign('/belajar')
        }
        return
      }
      void App.minimizeApp().catch(() => {})
    })
  }

  // Tangani App Links / Universal Links untuk konfirmasi email dan atur ulang sandi.
  const routeFromUrl = (rawUrl: string | undefined) => {
    if (!rawUrl) return
    const target = parseDeepLink(rawUrl)
    if (!target) return
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`
    if (current !== target) window.location.assign(target)
  }

  void App.addListener('appUrlOpen', ({ url }) => {
    routeFromUrl(url)
  })
  void App.getLaunchUrl()
    .then((launch) => routeFromUrl(launch?.url))
    .catch(() => {})

  void SplashScreen.hide({ fadeOutDuration: 200 }).catch(() => {})
}
