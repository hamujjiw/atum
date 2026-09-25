import { useId, type ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { t } from '@/strings/id'
import { IconButton } from './IconButton'
import { useModalDialog } from './useModalDialog'
import styles from './Modal.module.css'

interface ModalProps {
  open: boolean
  /** Dipanggil saat pengguna menutup modal (Esc, ketuk latar, atau tombol X). */
  onClose?: () => void
  /** Tampilkan tombol X di pojok. Bawaannya hanya tampil jika `onClose` diisi. */
  showClose?: boolean
  title: ReactNode
  children?: ReactNode
  /** Tombol aksi, disusun vertikal di bawah isi. */
  actions?: ReactNode
  /** Pakai `alertdialog` untuk konfirmasi yang butuh jawaban, misalnya keluar dari pelajaran. */
  role?: 'dialog' | 'alertdialog'
  className?: string
}

/** Modal di tengah layar, misalnya S09 Ajakan Login atau konfirmasi keluar pelajaran. */
export function Modal({
  open,
  onClose,
  showClose = Boolean(onClose),
  title,
  children,
  actions,
  role = 'dialog',
  className,
}: ModalProps) {
  const titleId = useId()
  const bodyId = useId()
  const dialogProps = useModalDialog(open, onClose)

  return (
    <dialog
      {...dialogProps}
      className={cx(styles.modal, className)}
      role={role === 'alertdialog' ? 'alertdialog' : undefined}
      aria-labelledby={titleId}
      aria-describedby={children ? bodyId : undefined}
    >
      {showClose && onClose && (
        <IconButton
          icon="close"
          label={t.common.close}
          onClick={onClose}
          className={styles.close}
        />
      )}
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      {children && (
        <div id={bodyId} className={styles.body}>
          {children}
        </div>
      )}
      {actions && <div className={styles.actions}>{actions}</div>}
    </dialog>
  )
}
