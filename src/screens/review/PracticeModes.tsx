import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { Icon, type IconName } from '@/components/ui'
import { FLASH_KEY, FLASH_MIN_WORDS, flashAvailable } from '@/domain/flash'
import { MIN_WORDS, practiceSize, type PracticeKind } from '@/domain/practice'
import { useActiveSrs } from '@/hooks/useActiveSrs'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { itemsById } from '@/services/local/contentService'
import { t } from '@/strings'
import styles from './Review.module.css'

const MODES: { kind: Exclude<PracticeKind, 'due'>; icon: IconName; tone: string }[] = [
  { kind: 'weak', icon: 'bulb', tone: 'toneStreak' },
  { kind: 'listen', icon: 'headphones', tone: 'toneInfo' },
  { kind: 'bare', icon: 'eyeOff', tone: 'toneAccent' },
  { kind: 'pairs', icon: 'shuffle', tone: 'toneDone' },
]

export function PracticeModes({ now }: { now: number }) {
  const navigate = useNavigate()
  const { progress } = useAppState()
  const srs = useActiveSrs()
  const flash = flashAvailable(srs.items, itemsById)
  const best = progress.lessons[FLASH_KEY]?.bestAccuracy ?? 0

  return (
    <details className={styles.modes}>
      <summary className={styles.modesToggle}>
        <h2 id="practice-title" className={page.cardTitle}>
          {t.review.practiceTitle}
        </h2>
        <Icon name="chevronRight" size={20} className={styles.disclosureIcon} />
      </summary>
      <div className={styles.modeList}>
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
              <span className={styles.modeText}>
                <span className={styles.modeName}>{copy.name}</span>
                <span className={styles.modeDetail}>
                  {size === 0 ? t.review.modeLocked(MIN_WORDS) : copy.detail}
                </span>
              </span>
              {size > 0 && <Icon name="chevronRight" size={20} />}
            </button>
          )
        })}
        <button
          type="button"
          className={styles.mode}
          disabled={!flash}
          onClick={() => navigate('/ulangan/kilat')}
        >
          <span className={cx(styles.modeIcon, styles.toneDone)}>
            <Icon name={flash ? 'bolt' : 'lock'} size={22} />
          </span>
          <span className={styles.modeText}>
            <span className={styles.modeName}>{t.review.flash.name}</span>
            {(!flash || best > 0) && (
              <span className={styles.modeDetail}>
                {flash ? t.review.flash.best(best) : t.review.modeLocked(FLASH_MIN_WORDS)}
              </span>
            )}
          </span>
          {flash && <Icon name="chevronRight" size={20} />}
        </button>
      </div>
    </details>
  )
}
