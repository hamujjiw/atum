import { useSyncExternalStore } from 'react'

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms?: string[]
  prompt(): Promise<void>
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

export type InstallMode = 'prompt' | 'ios' | null
export type InstallGuide = 'ios' | 'iosOther' | 'macSafari' | 'inAppIos' | 'inApp' | 'browser'

type InstallSnapshot = 'installed' | 'prompt' | InstallGuide

let deferredPrompt: BeforeInstallPromptEvent | null = null
let installed = false
let initialized = false
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function isStandalone(): boolean {
  // Di aplikasi toko tidak ada yang perlu dipasang lagi.
  if (import.meta.env.MODE === 'mobile') return true
  if (typeof window === 'undefined') return false
  const nav = navigator as Navigator & { standalone?: boolean }
  return nav.standalone === true || window.matchMedia('(display-mode: standalone)').matches
}

function isIos(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  return (
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
}

function isInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false
  return /TikTok|BytedanceWebview|musical_ly|Instagram|FBAN|FBAV|FB_IAB|Line\/|WhatsApp|Barcelona|MicroMessenger|Snapchat/i.test(
    navigator.userAgent,
  )
}

function isMacSafari(): boolean {
  if (typeof navigator === 'undefined' || isIos() || isInAppBrowser()) return false
  const ua = navigator.userAgent
  return (
    /Macintosh/i.test(ua) &&
    /Safari/i.test(ua) &&
    !/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS|Vivaldi|YaBrowser/i.test(ua)
  )
}

function isIosSafari(): boolean {
  if (!isIos() || isInAppBrowser()) return false
  return (
    /Safari/i.test(navigator.userAgent) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser/i.test(navigator.userAgent)
  )
}

function ensureListeners() {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  installed = isStandalone()

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt = event as BeforeInstallPromptEvent
    emit()
  })

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    installed = true
    emit()
  })

  const media = window.matchMedia('(display-mode: standalone)')
  media.addEventListener?.('change', (event) => {
    if (event.matches) {
      deferredPrompt = null
      installed = true
      emit()
    }
  })
}

function subscribe(listener: () => void) {
  ensureListeners()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): InstallSnapshot {
  ensureListeners()
  if (installed || isStandalone()) return 'installed'
  if (deferredPrompt) return 'prompt'
  if (isInAppBrowser()) return isIos() ? 'inAppIos' : 'inApp'
  if (isIosSafari()) return 'ios'
  if (isIos()) return 'iosOther'
  if (isMacSafari()) return 'macSafari'
  return 'browser'
}

async function triggerInstall(): Promise<boolean> {
  if (!deferredPrompt) return false
  const event = deferredPrompt
  // BeforeInstallPromptEvent.prompt() hanya boleh dipanggil sekali; bersihkan sebelum menunggu hasil
  // agar pembatalan maupun klik ganda tidak memicu InvalidStateError.
  deferredPrompt = null
  try {
    await event.prompt()
    const { outcome } = await event.userChoice
    if (outcome === 'accepted') {
      installed = true
      return true
    }
  } catch {
    // Event sudah terpakai atau dibatalkan browser.
  } finally {
    emit()
  }
  return false
}

/** Pasang pendengar `beforeinstallprompt` sedini mungkin di `main.tsx` sebelum rute utama selesai dimuat. */
export function initInstallPrompt() {
  ensureListeners()
}

ensureListeners()

/**
 * Status pemasangan PWA. `mode` tetap `'prompt'`, `'ios'`, atau `null` (untuk tombol di Profil/Pengaturan),
 * sementara `installed` dan `guide` dipakai tur agar semua browser yang belum memasang mendapat panduan yang pas.
 */
export function useInstallPrompt(): {
  mode: InstallMode
  installed: boolean
  guide: InstallGuide
  install: () => Promise<boolean>
} {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => 'browser' as const)
  const mode: InstallMode = snapshot === 'prompt' || snapshot === 'ios' ? snapshot : null
  const guide: InstallGuide =
    snapshot === 'installed' || snapshot === 'prompt' ? 'browser' : snapshot
  return { mode, installed: snapshot === 'installed', guide, install: triggerInstall }
}
