import { useId, type ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import { Icon } from './Icon'
import { IconButton } from './IconButton'
import { useModalDialog } from './useModalDialog'
import styles from './BottomSheet.module.css'

interface BottomSheetProps {
  open: boolean
  onClose?: () => void
  title?: ReactNode
  ariaLabel?: string
  children: ReactNode
  footer?: ReactNode
  /** Kendali kecil sebaris tombol tutup, di sisi kiri lembar tanpa judul. */
  corner?: ReactNode
  className?: string
}

/** Isi lembar berupa pesan: kartu utama berikon dan catatan singkat di bawahnya. */
export function SheetMessage({ lead, note }: { lead: ReactNode; note?: ReactNode }) {
  return (
    <div className={styles.message}>
      <div className={styles.leadCard}>
        <span className={styles.leadIcon} aria-hidden="true">
          <Icon name="flag" size={18} />
        </span>
        <p className={styles.lead}>{lead}</p>
      </div>
      {note && (
        <div className={styles.noteCard}>
          <Icon name="info" size={16} className={styles.noteIcon} />
          <p className={styles.note}>{note}</p>
        </div>
      )}
    </div>
  )
}

/** Popup di tengah layar dengan isi yang bisa digulir dan tombol di kakinya. Namanya dari bentuk lama yang naik dari bawah. */
export function BottomSheet({
  open,
  onClose,
  title,
  ariaLabel,
  children,
  footer,
  corner,
  className,
}: BottomSheetProps) {
  const titleId = useId()
  const dialogProps = useModalDialog(open, onClose)

  return (
    <dialog
      {...dialogProps}
      className={cx(styles.sheet, className)}
      aria-labelledby={title ? titleId : undefined}
      aria-label={!title ? (ariaLabel ?? t.app.name) : undefined}
    >
      {(title || onClose) && (
        <header
          className={cx(
            styles.header,
            !title && styles.headerBare,
            Boolean(corner) && styles.headerCorner,
          )}
        >
          {title && (
            <h2 id={titleId} className={styles.title} tabIndex={-1} data-initial-focus="">
              {title}
            </h2>
          )}
          {corner && <div className={styles.corner}>{corner}</div>}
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
      <div
        className={styles.body}
        tabIndex={!title ? -1 : undefined}
        data-initial-focus={!title ? '' : undefined}
      >
        {children}
      </div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </dialog>
  )
}
