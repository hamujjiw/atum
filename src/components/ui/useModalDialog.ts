import { useEffect, useRef, type MouseEvent, type SyntheticEvent } from 'react'
import { exitDurationMs } from '@/lib/motion'

/**
 * Mengendalikan elemen <dialog> modal dari prop `open`, lengkap dengan animasi keluar.
 * Fokus terkunci di dalam dialog dan tombol Esc ditangani oleh browser.
 *
 * `onDismiss` dipanggil saat pengguna menekan Esc atau mengetuk latar.
 * Tanpa `onDismiss`, dialog hanya bisa ditutup lewat tombol di dalamnya.
 */
export function useModalDialog(open: boolean, onDismiss?: () => void) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return

    if (open) {
      delete dialog.dataset.closing
      if (!dialog.open) dialog.showModal()
      return
    }

    if (!dialog.open) return
    dialog.dataset.closing = ''
    const timer = window.setTimeout(() => {
      dialog.close()
      delete dialog.dataset.closing
    }, exitDurationMs())
    return () => window.clearTimeout(timer)
  }, [open])

  const dialogProps = {
    ref,
    onCancel: (event: SyntheticEvent<HTMLDialogElement>) => {
      event.preventDefault()
      onDismiss?.()
    },
    // Browser bisa menutup dialog tanpa bisa dicegah (misalnya Esc ditekan dua kali).
    // Jika itu terjadi saat `open` masih true, samakan lagi keadaannya.
    onClose: () => {
      if (!open) return
      if (onDismiss) onDismiss()
      else ref.current?.showModal()
    },
    onClick: (event: MouseEvent<HTMLDialogElement>) => {
      if (event.target === event.currentTarget) onDismiss?.()
    },
  }

  return dialogProps
}
