import { useEffect, useState } from 'react'
import { Button, Cat } from '@/components/ui'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import layout from './Lesson.module.css'
import styles from './LessonCelebration.module.css'

/** Sapaan tersendiri: Atum selesai berinteraksi dan sembunyi sebelum nilai dipasang. */
export function LessonCelebration({
  accuracy,
  perfect,
  onDone,
}: {
  accuracy: number
  perfect: boolean
  onDone: () => void
}) {
  const [hiding, setHiding] = useState(false)
  const praise =
    perfect && accuracy >= 1
      ? t.summary.praisePerfect
      : accuracy >= 0.8
        ? t.summary.praiseStrong
        : t.summary.praiseEffort
  useEffect(() => {
    const hide = window.setTimeout(() => setHiding(true), 1800)
    return () => window.clearTimeout(hide)
  }, [])
  useEffect(() => {
    if (!hiding) return
    const done = window.setTimeout(onDone, 300)
    return () => window.clearTimeout(done)
  }, [hiding, onDone])
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const skip = () => {
      if (media.matches) onDone()
    }
    media.addEventListener('change', skip)
    return () => media.removeEventListener('change', skip)
  }, [onDone])
  return (
    <div
      className={cx(layout.summary, hiding && styles.hiding)}
      data-summary-step="praise"
      data-summary-phase={hiding ? 'hide' : 'greet'}
    >
      <div className={cx(layout.summaryBody, styles.greetingBody)}>
        <h1 className={styles.praise}>{praise}</h1>
        <div className={styles.window} aria-hidden="true">
          <div className={styles.mascot} data-cat-greeting>
            <Cat mood="idle" talking size="100%" label="" />
          </div>
        </div>
      </div>
      <div className={layout.footer}>
        <Button block autoFocus onClick={onDone}>
          {t.common.continue}
        </Button>
      </div>
    </div>
  )
}
