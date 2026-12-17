import { useSyncExternalStore } from 'react'

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms?: string[]
  prompt(): Promise<void>
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

export type InstallMode = 'prompt' | 'ios' | null

let deferredPrompt: BeforeInstallPromptEvent | null = null
let installed = false
let initialized = false
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  const nav = navigator as Navigator & { standalone?: boolean }
  return nav.standalone === true || window.matchMedia('(display-mode: standalone)').matches
}

function isIosSafari(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const ios =
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  if (!ios) return false
  return /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser/i.test(ua)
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

function getSnapshot(): InstallMode {
  ensureListeners()
  if (installed || isStandalone()) return null
  if (deferredPrompt) return 'prompt'
  if (isIosSafari()) return 'ios'
  return null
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

ensureListeners()

/**
 * Status pemasangan PWA. Mengembalikan `'prompt'` saat browser memicu `beforeinstallprompt`,
 * `'ios'` di Safari iOS yang belum terpasang, atau `null` bila tidak didukung atau sudah terpasang.
 */
export function useInstallPrompt() {
  const mode = useSyncExternalStore(subscribe, getSnapshot, () => null)
  return { mode, install: triggerInstall }
}
