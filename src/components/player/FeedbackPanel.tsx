import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button, Cat, Icon } from '@/components/ui'
import type { CatExpression } from '@/domain/mascot'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './Player.module.css'

const OK_EXPRESSIONS: readonly CatExpression[] = ['happy', 'wink', 'smug', 'starry']
const BAD_EXPRESSIONS: readonly CatExpression[] = ['shock', 'shy', 'dizzy']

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
  /** Ikut alur layar dialog agar tidak menutupi percakapan atau pilihan. */
  inline?: boolean
  /** Lembar ringkas di atas ruang cadangan soal pilihan: tanpa kartu jawaban benar. */
  compact?: boolean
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
  inline = false,
  compact = false,
  actionLabel = t.common.continue,
  onContinue,
}: FeedbackPanelProps) {
  const button = useRef<HTMLButtonElement>(null)
  const [replay, setReplay] = useState(0)
  useEffect(() => {
    button.current?.focus({ preventScroll: true })
  }, [])

  return (
    <section
      className={cx(
        styles.feedback,
        inline && styles.inline,
        compact && styles.fbCompact,
        note ? styles.note : correct ? styles.ok : styles.bad,
        leaving && styles.leave,
      )}
      inert={leaving}
    >
      {peek && note && (
        <span className={styles.fbPeek} aria-hidden="true">
          <Cat mood="idle" size="var(--peek-size)" label="" animated={false} />
        </span>
      )}
      <div className={cx(styles.fbHead, !correct && !note && styles.fbCorrection)}>
        {peek && !note ? (
          <button
            type="button"
            className={styles.fbMascot}
            aria-label={t.feedback.replayMascot}
            onClick={() => setReplay((value) => value + 1)}
          >
            <Cat
              key={`${correct}-${replay}`}
              mood={correct ? 'happy' : 'sad'}
              expression={
                correct
                  ? OK_EXPRESSIONS[replay % OK_EXPRESSIONS.length]
                  : BAD_EXPRESSIONS[replay % BAD_EXPRESSIONS.length]
              }
              reaction={correct ? 'correct' : 'wrong'}
              size="100%"
              label=""
            />
            <span className={styles.fbIcon} aria-hidden="true">
              <Icon name={correct ? 'check' : 'close'} size={18} strokeWidth={3.2} />
            </span>
          </button>
        ) : (
          <span className={styles.fbIcon} aria-hidden="true">
            <Icon name={note ? 'bulb' : correct ? 'check' : 'close'} size={26} strokeWidth={3.2} />
          </span>
        )}
        <div className={styles.fbText} role="status">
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
