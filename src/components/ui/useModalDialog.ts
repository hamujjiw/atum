import { useEffect, useRef, type MouseEvent, type SyntheticEvent } from 'react'
import { exitDurationMs } from '@/lib/motion'

export function useModalDialog(open: boolean, onDismiss?: () => void) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return

    if (open) {
      delete dialog.dataset.closing
      if (!dialog.open) {
        dialog.showModal()
        // Fokus awal ke judul, bukan tombol tutup, supaya tidak ada cincin fokus yang mengganggu.
        dialog.querySelector<HTMLElement>('[data-initial-focus]')?.focus({ preventScroll: true })
      }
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
    // Esc yang ditekan dua kali tetap menutup dialog, jadi samakan lagi dengan prop `open`.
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
