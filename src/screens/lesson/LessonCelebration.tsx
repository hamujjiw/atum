import { useEffect, useState } from 'react'
import { Cat } from '@/components/ui'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import layout from './Lesson.module.css'
import styles from './LessonCelebration.module.css'

/** Kucing pengguna selesai menyapa dan sembunyi sebelum nilai dipasang. */
export function LessonCelebration({
  accuracy,
  perfect,
  onDone,
}: {
  accuracy: number
  perfect: boolean
  onDone: () => void
}) {
  const [phase, setPhase] = useState<'greet' | 'quiet' | 'hide'>('greet')
  const praise =
    perfect && accuracy >= 1
      ? t.summary.praisePerfect
      : accuracy >= 0.8
        ? t.summary.praiseStrong
        : t.summary.praiseEffort
  const speakingFor = 360 + Math.max(1600, praise.split(/\s+/).length * 330)
  useEffect(() => {
    const quiet = window.setTimeout(() => setPhase('quiet'), speakingFor)
    const hide = window.setTimeout(() => setPhase('hide'), speakingFor + 180)
    return () => {
      window.clearTimeout(quiet)
      window.clearTimeout(hide)
    }
  }, [speakingFor])
  useEffect(() => {
    if (phase !== 'hide') return
    const done = window.setTimeout(onDone, 300)
    return () => window.clearTimeout(done)
  }, [phase, onDone])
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
      className={cx(layout.summary, styles.greeting, phase === 'hide' && styles.hiding)}
      data-summary-step="praise"
      data-summary-phase={phase}
    >
      <div className={cx(layout.summaryBody, styles.greetingBody)}>
        <h1 className={styles.praise}>{praise}</h1>
        <div className={styles.window} aria-hidden="true">
          <div className={styles.mascot} data-cat-greeting>
            <Cat
              mood={perfect && accuracy >= 1 ? 'cheer' : 'happy'}
              expression={perfect && accuracy >= 1 ? 'starry' : 'happy'}
              talking={phase === 'greet'}
              size="100%"
              label=""
            />
          </div>
        </div>
      </div>
    </div>
  )
}
