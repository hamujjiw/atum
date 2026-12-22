import { useId, type ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import { IconButton } from './IconButton'
import { useModalDialog } from './useModalDialog'
import styles from './Modal.module.css'

interface ModalProps {
  open: boolean
  onClose?: () => void
  showClose?: boolean
  title: ReactNode
  /** Gambar selebar jendela di paling atas, sampai ke tepinya. */
  banner?: ReactNode
  illustration?: ReactNode
  children?: ReactNode
  actions?: ReactNode
  role?: 'dialog' | 'alertdialog'
  className?: string
  /** Kartunya saja di tempat, tanpa dialog dan latar gelap; untuk pratinjau di Dashboard admin. */
  inline?: boolean
}

export function Modal({
  open,
  onClose,
  showClose = Boolean(onClose),
  title,
  banner,
  illustration,
  children,
  actions,
  role = 'dialog',
  className,
  inline = false,
}: ModalProps) {
  const titleId = useId()
  const bodyId = useId()
  const dialogProps = useModalDialog(open && !inline, onClose)

  const content = (
    <>
      {showClose && onClose && (
        <IconButton
          icon="close"
          label={t.common.close}
          onClick={onClose}
          className={styles.close}
        />
      )}
      {banner && <div className={styles.banner}>{banner}</div>}
      {illustration && <div className={styles.illustration}>{illustration}</div>}
      <h2 id={titleId} className={styles.title} tabIndex={-1} data-initial-focus>
        {title}
      </h2>
      {children && (
        <div id={bodyId} className={styles.body}>
          {children}
        </div>
      )}
      {actions && <div className={styles.actions}>{actions}</div>}
    </>
  )

  if (inline)
    return (
      <div
        role="group"
        className={cx(styles.modal, styles.inline, className)}
        aria-labelledby={titleId}
      >
        {content}
      </div>
    )
  return (
    <dialog
      {...dialogProps}
      className={cx(styles.modal, className)}
      role={role === 'alertdialog' ? 'alertdialog' : undefined}
      aria-labelledby={titleId}
      aria-describedby={children ? bodyId : undefined}
    >
      {content}
    </dialog>
  )
}
