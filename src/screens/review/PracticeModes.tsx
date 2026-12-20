import page from '@/components/app/Page.module.css'
import { Button, Icon, type IconName } from '@/components/ui'
import { FLASH_KEY, FLASH_MIN_WORDS, flashAvailable } from '@/domain/flash'
import { MIN_WORDS, practiceSize, type PracticeKind } from '@/domain/practice'
import { useGuestGate } from '@/hooks/useGuestGate'
import { useActiveSrs } from '@/hooks/useActiveSrs'
import { useAppState } from '@/hooks/useAppState'
import { useSrsDictionary } from '@/hooks/useSrsDictionary'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './Review.module.css'

const MODES: { kind: Exclude<PracticeKind, 'due'>; icon: IconName; tone: string }[] = [
  { kind: 'weak', icon: 'bulb', tone: 'toneStreak' },
  { kind: 'listen', icon: 'headphones', tone: 'toneInfo' },
  { kind: 'bare', icon: 'eyeOff', tone: 'toneAccent' },
  { kind: 'pairs', icon: 'shuffle', tone: 'toneDone' },
]

export function PracticeModes({
  now,
  hasItems,
  onOpenLatsol,
}: {
  now: number
  hasItems: boolean
  onOpenLatsol: () => void
}) {
  const { go, prompt: guestPrompt } = useGuestGate()
  const { progress } = useAppState()
  const srs = useActiveSrs(true)
  const dict = useSrsDictionary(srs.items)
  const flash = flashAvailable(srs.items, dict)
  const best = progress.lessons[FLASH_KEY]?.bestAccuracy ?? 0

  return (
    <section className={styles.modes} aria-labelledby="practice-title">
      <div className={page.cardHead}>
        <h2 id="practice-title" className={page.cardTitle}>
          {t.review.practiceTitle}
        </h2>
      </div>
      <div className={styles.modeGrid}>
        {hasItems && (
          <>
            {MODES.map((mode) => {
              const size = practiceSize(mode.kind, srs.items, dict, now)
              const copy = t.review.modes[mode.kind]
              return (
                <Button
                  key={mode.kind}
                  type="button"
                  className={styles.mode}
                  variant="secondary"
                  disabled={size === 0}
                  onClick={() => go(`/ulangan/sesi?jenis=${mode.kind}`)}
                >
                  <span className={styles.modeContent}>
                    <span className={cx(styles.modeIcon, styles[mode.tone])}>
                      <Icon name={size === 0 ? 'lock' : mode.icon} size={20} />
                    </span>
                    <span className={styles.modeText}>
                      <span className={styles.modeName}>{copy.name}</span>
                      {size === 0 && (
                        <span className={styles.modeDetail}>{t.review.modeLocked(MIN_WORDS)}</span>
                      )}
                    </span>
                  </span>
                </Button>
              )
            })}
            <Button
              type="button"
              className={cx(styles.mode, styles.modeWide)}
              variant="secondary"
              disabled={!flash}
              onClick={() => go('/ulangan/kilat')}
            >
              <span className={styles.modeContent}>
                <span className={cx(styles.modeIcon, styles.toneDone)}>
                  <Icon name={flash ? 'bolt' : 'lock'} size={20} />
                </span>
                <span className={styles.modeText}>
                  <span className={styles.modeName}>{t.review.flash.name}</span>
                  {(!flash || best > 0) && (
                    <span className={styles.modeDetail}>
                      {flash ? t.review.flash.best(best) : t.review.modeLocked(FLASH_MIN_WORDS)}
                    </span>
                  )}
                </span>
                {flash && <Icon name="chevronRight" size={20} className={styles.modeArrow} />}
              </span>
            </Button>
          </>
        )}
        <Button
          type="button"
          className={cx(styles.mode, styles.modeWide)}
          variant="secondary"
          onClick={onOpenLatsol}
        >
          <span className={styles.modeContent}>
            <span className={cx(styles.modeIcon, styles.toneInfo)}>
              <Icon name="cards" size={20} />
            </span>
            <span className={styles.modeText}>
              <span className={styles.modeName}>{t.latsol.hubTitle}</span>
              <span className={styles.modeDetail}>{t.latsol.subtitle}</span>
            </span>
            <Icon name="chevronRight" size={20} className={styles.modeArrow} />
          </span>
        </Button>
      </div>
      {guestPrompt}
    </section>
  )
}
