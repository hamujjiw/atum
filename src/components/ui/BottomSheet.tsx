import { useId, type ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import { IconButton } from './IconButton'
import { useModalDialog } from './useModalDialog'
import styles from './BottomSheet.module.css'

interface BottomSheetProps {
  open: boolean
  onClose?: () => void
  title?: ReactNode
  children: ReactNode
  footer?: ReactNode
  className?: string
}

/** Isi lembar berupa pesan: satu kalimat utama dan satu keterangan singkat, satu sumbu tengah. */
export function SheetMessage({ lead, note }: { lead: ReactNode; note?: ReactNode }) {
  return (
    <div className={styles.message}>
      <p className={styles.lead}>{lead}</p>
      {note && <p className={styles.note}>{note}</p>}
    </div>
  )
}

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
        <header className={cx(styles.header, !title && styles.headerBare)}>
          {title && (
            <h2 id={titleId} className={styles.title} tabIndex={-1} data-initial-focus="">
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
