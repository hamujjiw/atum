import { useEffect, useRef, type ReactNode } from 'react'
import { Button, Cat, Icon } from '@/components/ui'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './Player.module.css'

interface FeedbackPanelProps {
  correct: boolean
  title?: string
  detail?: ReactNode
  /** Lembar turun karena soal sedang berganti. */
  leaving?: boolean
  /** Kucing yang mengintip di balik lembar; dimatikan kalau kucingnya sudah tampil di layar. */
  peek?: boolean
  /** Catatan tanpa benar atau salah, misalnya koreksi balasan yang diketik di obrolan. */
  note?: boolean
  actionLabel?: string
  onContinue: () => void
}

export function FeedbackPanel({
  correct,
  title,
  detail,
  leaving = false,
  peek = true,
  note = false,
  actionLabel = t.common.continue,
  onContinue,
}: FeedbackPanelProps) {
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    button.current?.focus({ preventScroll: true })
  }, [])

  return (
    <section
      className={cx(
        styles.feedback,
        note ? styles.note : correct ? styles.ok : styles.bad,
        leaving && styles.leave,
      )}
      inert={leaving}
    >
      {/* Kucing berdiri di balik lembar: kepala, kostum, dan tangannya terlihat di atas tepi. */}
      {peek && (
        <span className={styles.fbPeek} aria-hidden="true">
          <Cat mood={correct ? 'happy' : 'sad'} size="var(--peek-size)" label="" />
        </span>
      )}
      <div className={styles.fbHead} role="status">
        <span className={styles.fbIcon} aria-hidden="true">
          <Icon name={note ? 'bulb' : correct ? 'check' : 'close'} size={26} strokeWidth={3.2} />
        </span>
        <div className={styles.fbText}>
          {title && <span className={styles.fbTitle}>{title}</span>}
          {detail && (
            <div className={styles.fbDetail} data-fit-box>
              {detail}
            </div>
          )}
        </div>
      </div>
      <Button
        ref={button}
        block
        variant={note ? 'primary' : correct ? 'success' : 'danger'}
        aria-disabled={leaving || undefined}
        onClick={onContinue}
      >
        {actionLabel}
      </Button>
    </section>
  )
}
