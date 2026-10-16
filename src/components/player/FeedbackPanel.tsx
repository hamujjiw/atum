import { useEffect, useRef, type ReactNode } from 'react'
import { Button, Cat, Icon } from '@/components/ui'
import type { CatStage } from '@/domain/catGrowth'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './Player.module.css'

interface FeedbackPanelProps {
  correct: boolean
  title: string
  detail?: ReactNode
  stage: CatStage
  /** Lembar turun karena soal sedang berganti. */
  leaving?: boolean
  /** Kucing yang mengintip di balik lembar; dimatikan kalau kucingnya sudah tampil di layar. */
  peek?: boolean
  /** Catatan tanpa benar atau salah, misalnya koreksi balasan yang diketik di obrolan. */
  note?: boolean
  onContinue: () => void
}

export function FeedbackPanel({
  correct,
  title,
  detail,
  stage,
  leaving = false,
  peek = true,
  note = false,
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
      aria-live="polite"
      inert={leaving}
    >
      {/* Kucing berdiri di balik lembar: kepala, kostum, dan tangannya terlihat di atas tepi. */}
      {peek && (
        <span className={styles.fbPeek} data-stage={stage} aria-hidden="true">
          <Cat stage={stage} mood={correct ? 'happy' : 'sad'} size="var(--peek-size)" label="" />
        </span>
      )}
      <div className={styles.fbHead}>
        <span className={styles.fbIcon}>
          <Icon name={note ? 'bulb' : correct ? 'check' : 'close'} size={26} strokeWidth={3.2} />
        </span>
        <div className={styles.fbText}>
          <span className={styles.fbTitle}>{title}</span>
          {detail && <div className={styles.fbDetail}>{detail}</div>}
        </div>
      </div>
      <Button
        ref={button}
        block
        variant={note ? 'primary' : correct ? 'success' : 'danger'}
        aria-disabled={leaving || undefined}
        onClick={onContinue}
      >
        {t.common.continue}
      </Button>
    </section>
  )
}
