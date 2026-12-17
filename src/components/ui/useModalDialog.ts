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
      if (event.currentTarget.dataset.closing !== undefined) return
      onDismiss?.()
    },
    // Esc yang ditekan dua kali tetap menutup dialog, jadi samakan lagi dengan prop `open`.
    onClose: () => {
      if (!open) return
      if (onDismiss) onDismiss()
      else if (ref.current?.isConnected && !ref.current.open) ref.current.showModal()
    },
    onClick: (event: MouseEvent<HTMLDialogElement>) => {
      if (!onDismiss || event.target !== event.currentTarget) return
      if (event.currentTarget.dataset.closing !== undefined) return
      // Klik sintetis dari keyboard tidak membawa koordinat pointer; abaikan agar tidak menutup dialog.
      if (event.detail === 0 && event.clientX === 0 && event.clientY === 0) return
      const rect = event.currentTarget.getBoundingClientRect()
      const outside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      if (outside) onDismiss()
    },
  }

  return dialogProps
}
