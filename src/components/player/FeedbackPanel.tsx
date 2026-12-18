import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button, Cat, Icon } from '@/components/ui'
import type { CatExpression } from '@/domain/mascot'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './Player.module.css'

const OK_EXPRESSIONS: readonly CatExpression[] = ['happy', 'wink', 'smug', 'starry']
const WARN_EXPRESSIONS: readonly CatExpression[] = ['shy', 'pout', 'dizzy']
const BAD_EXPRESSIONS: readonly CatExpression[] = ['shock', 'shy', 'dizzy']
/** Jeda singkat agar ketukan refleks tidak langsung menutup lembar jawaban salah. */
const WRONG_GUARD_MS = 400

interface FeedbackPanelProps {
  correct: boolean
  /** Nada kuning hangat untuk latihan yang selesai tapi sempat keliru, misalnya Pasangkan (L05). */
  warn?: boolean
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
  warn = false,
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
  const needsGuard = !correct && !note
  const guardKey = needsGuard ? `${String(warn)}|${title ?? ''}` : null
  const [armedKey, setArmedKey] = useState<string | null>(null)
  const coolingDown = guardKey !== null && armedKey !== guardKey
  useEffect(() => {
    if (!guardKey) return
    const timer = window.setTimeout(() => setArmedKey(guardKey), WRONG_GUARD_MS)
    return () => window.clearTimeout(timer)
  }, [guardKey])
  useEffect(() => {
    button.current?.focus({ preventScroll: true })
  }, [])

  const handleContinue = () => {
    if (coolingDown) return
    onContinue()
  }

  const tone = note ? 'note' : correct ? 'ok' : warn ? 'warn' : 'bad'

  return (
    <section
      className={cx(
        styles.feedback,
        inline && styles.inline,
        compact && styles.fbCompact,
        styles[tone],
        leaving && styles.leave,
      )}
      inert={leaving}
    >
      {peek && note && (
        <span className={styles.fbPeek} aria-hidden="true">
          <Cat mood="idle" size="var(--peek-size)" label="" animated={false} />
        </span>
      )}
      <div className={cx(styles.fbHead, tone === 'bad' && styles.fbCorrection)}>
        {peek && !note ? (
          <button
            type="button"
            className={styles.fbMascot}
            aria-label={t.feedback.replayMascot}
            onClick={() => setReplay((value) => value + 1)}
          >
            <Cat
              key={`${tone}-${replay}`}
              mood={tone === 'ok' ? 'happy' : tone === 'warn' ? 'idle' : 'sad'}
              expression={
                tone === 'ok'
                  ? OK_EXPRESSIONS[replay % OK_EXPRESSIONS.length]
                  : tone === 'warn'
                    ? WARN_EXPRESSIONS[replay % WARN_EXPRESSIONS.length]
                    : BAD_EXPRESSIONS[replay % BAD_EXPRESSIONS.length]
              }
              reaction={tone === 'ok' ? 'correct' : tone === 'bad' ? 'wrong' : undefined}
              size="100%"
              label=""
            />
            <span className={styles.fbIcon} aria-hidden="true">
              <Icon
                name={tone === 'ok' ? 'check' : tone === 'warn' ? 'alert' : 'close'}
                size={tone === 'warn' ? 16 : 18}
                strokeWidth={3.2}
              />
            </span>
          </button>
        ) : (
          <span className={styles.fbIcon} aria-hidden="true">
            <Icon
              name={note ? 'bulb' : tone === 'ok' ? 'check' : tone === 'warn' ? 'alert' : 'close'}
              size={26}
              strokeWidth={3.2}
            />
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
        variant={
          note ? 'primary' : tone === 'ok' ? 'success' : tone === 'warn' ? 'warning' : 'danger'
        }
        aria-disabled={leaving || coolingDown || undefined}
        onKeyDown={(event) => {
          if (event.repeat) event.preventDefault()
        }}
        onClick={handleContinue}
      >
        {actionLabel}
      </Button>
    </section>
  )
}
