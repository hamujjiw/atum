import { useEffect, useRef, type ReactNode } from 'react'
import { Button, Cat, Icon } from '@/components/ui'
import type { CatStage } from '@/domain/catGrowth'
import { cx } from '@/lib/cx'
import { t } from '@/strings/id'
import styles from './Player.module.css'

interface FeedbackPanelProps {
  correct: boolean
  title: string
  detail?: ReactNode
  stage: CatStage
  onContinue: () => void
}

export function FeedbackPanel({ correct, title, detail, stage, onContinue }: FeedbackPanelProps) {
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    button.current?.focus({ preventScroll: true })
  }, [])

  return (
    <section className={cx(styles.feedback, correct ? styles.ok : styles.bad)} aria-live="polite">
      <span className={styles.fbPeek} aria-hidden="true">
        <Cat stage={stage} mood={correct ? 'happy' : 'sad'} size={84} label="" />
      </span>
      <div className={styles.fbHead}>
        <span className={styles.fbIcon}>
          <Icon name={correct ? 'check' : 'close'} size={26} strokeWidth={3.2} />
        </span>
        <div className={styles.fbText}>
          <span className={styles.fbTitle}>{title}</span>
          {detail && <div className={styles.fbDetail}>{detail}</div>}
        </div>
      </div>
      <Button ref={button} block variant={correct ? 'success' : 'danger'} onClick={onContinue}>
        {t.common.continue}
      </Button>
    </section>
  )
}
