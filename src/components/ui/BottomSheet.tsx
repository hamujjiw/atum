import { useId, type ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { t } from '@/strings/id'
import { IconButton } from './IconButton'
import { useModalDialog } from './useModalDialog'
import styles from './BottomSheet.module.css'

interface BottomSheetProps {
  open: boolean
  /** Dipanggil saat pengguna menutup lembar (tombol X, Esc, atau ketuk latar). */
  onClose?: () => void
  title?: ReactNode
  children: ReactNode
  /** Area tombol yang tetap terlihat di bagian bawah lembar. */
  footer?: ReactNode
  className?: string
}

/** Lembar yang naik dari bawah, misalnya untuk S05 Detail Unit (PRD Bagian 8). */
export function BottomSheet({
  open,
  onClose,
  title,
  children,
  footer,
  className,
}: BottomSheetProps) {
  const titleId = useId()
  const dialogProps = useModalDialog(open, onClose)

  return (
    <dialog
      {...dialogProps}
      className={cx(styles.sheet, className)}
      aria-labelledby={title ? titleId : undefined}
    >
      <div className={styles.handle} aria-hidden="true" />
      {(title || onClose) && (
        <header className={styles.header}>
          {title && (
            <h2 id={titleId} className={styles.title}>
              {title}
            </h2>
          )}
          {onClose && (
            <IconButton
              icon="close"
              label={t.common.close}
              onClick={onClose}
              className={styles.close}
            />
          )}
        </header>
      )}
      <div className={styles.body}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </dialog>
  )
}
