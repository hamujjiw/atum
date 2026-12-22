import { useEffect, useRef } from 'react'

export type NativeBackAction = 'dialog' | 'overlay' | 'exit' | 'history' | 'minimize'

type BackHandler = () => void

const ROOT_PATHS = new Set([
  '/',
  '/mulai',
  '/belajar',
  '/ulangan',
  '/kana',
  '/kata',
  '/peringkat',
  '/profil',
])
const handlers: BackHandler[] = []

/**
 * Daftarkan penangan tombol Back Android untuk overlay/popover aktif.
 * Penangan yang terakhir didaftarkan (teratas) dipanggil lebih dulu.
 */
export function registerNativeBackHandler(handler: BackHandler): () => void {
  handlers.push(handler)
  return () => {
    const index = handlers.lastIndexOf(handler)
    if (index !== -1) handlers.splice(index, 1)
  }
}

/**
 * Jalankan penangan overlay paling atas. Mengembalikan true bila ada overlay yang menangani Back.
 */
export function dispatchNativeBack(): boolean {
  const top = handlers[handlers.length - 1]
  if (!top) return false
  top()
  return true
}

/** Hook React untuk mendaftarkan penangan Back selama overlay/popover aktif. */
export function useNativeBack(handler: BackHandler, active = true): void {
  const ref = useRef(handler)
  useEffect(() => {
    ref.current = handler
  }, [handler])
  useEffect(() => {
    if (!active) return
    return registerNativeBackHandler(() => ref.current())
  }, [active])
}

/**
 * Urutan penangan tombol Back Android:
 * 1. `<dialog open>` teratas (konfirmasi keluar, modal, lembar).
 * 2. Penangan overlay/popover terdaftar paling atas (definisi kata, pembaca surat, kartu pelajaran, tur).
 * 3. Tombol keluar sesi aktif (`button[data-native-back="exit"]`).
 * 4. Riwayat router untuk rute non-root; minimize untuk rute root.
 */
export function handleAndroidBack(options?: {
  canGoBack?: boolean
  onMinimize?: () => void
}): NativeBackAction {
  const dialogs = document.querySelectorAll<HTMLDialogElement>('dialog[open]')
  const topDialog = dialogs[dialogs.length - 1]
  if (topDialog) {
    topDialog.close()
    return 'dialog'
  }
  if (dispatchNativeBack()) {
    return 'overlay'
  }
  const exitTrigger = document.querySelector<HTMLButtonElement>('button[data-native-back="exit"]')
  if (exitTrigger && !exitTrigger.disabled) {
    exitTrigger.click()
    return 'exit'
  }
  const atRoot = ROOT_PATHS.has(window.location.pathname)
  if (!atRoot) {
    if (options?.canGoBack || window.history.length > 1) {
      window.history.back()
    } else {
      window.location.assign('/belajar')
    }
    return 'history'
  }
  options?.onMinimize?.()
  return 'minimize'
}

if (import.meta.env.DEV && typeof window !== 'undefined') {
  window.addEventListener('atum:native-back', (event) => {
    const detail = (event as CustomEvent<{ canGoBack?: boolean; result?: NativeBackAction }>).detail
    const action = handleAndroidBack({ canGoBack: detail?.canGoBack ?? true })
    if (detail) detail.result = action
  })
}
