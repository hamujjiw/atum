import { useNavigate } from 'react-router'
import { Icon, type IconName } from '@/components/ui'
import { MIN_WORDS, practiceSize, type PracticeKind } from '@/domain/practice'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { itemsById } from '@/services/local/contentService'
import { t } from '@/strings/id'
import styles from './Review.module.css'

const MODES: { kind: Exclude<PracticeKind, 'due'>; icon: IconName; tone: string }[] = [
  { kind: 'weak', icon: 'bulb', tone: 'toneStreak' },
  { kind: 'listen', icon: 'headphones', tone: 'toneInfo' },
  { kind: 'bare', icon: 'eyeOff', tone: 'toneAccent' },
  { kind: 'pairs', icon: 'shuffle', tone: 'toneDone' },
]

export function PracticeModes({ now }: { now: number }) {
  const navigate = useNavigate()
  const { srs } = useAppState()

  return (
    <section className={styles.modes} aria-labelledby="practice-title">
      <h2 id="practice-title" className={styles.sectionTitle}>
        {t.review.practiceTitle}
      </h2>
      <div className={styles.modeGrid}>
        {MODES.map((mode) => {
          const size = practiceSize(mode.kind, srs.items, itemsById, now)
          const copy = t.review.modes[mode.kind]
          return (
            <button
              key={mode.kind}
              type="button"
              className={styles.mode}
              disabled={size === 0}
              onClick={() => navigate(`/ulangan/sesi?jenis=${mode.kind}`)}
            >
              <span className={cx(styles.modeIcon, styles[mode.tone])}>
                <Icon name={size === 0 ? 'lock' : mode.icon} size={22} />
              </span>
              <span className={styles.modeName}>{copy.name}</span>
              <span className={styles.modeDetail}>
                {size === 0 ? t.review.modeLocked(MIN_WORDS) : copy.detail}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
