import { useState, type CSSProperties } from 'react'
import { Button, Cat } from '@/components/ui'
import type { UnitMeta } from '@/domain/content'
import type { CostumeId } from '@/domain/costume'
import { useCueOnMount } from '@/hooks/useCue'
import { useScrollTop } from '@/hooks/useScrollTop'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { t } from '@/strings/id'
import styles from './SkipCelebration.module.css'

const CONFETTI = 24
const MINI_START = 1750
const MINI_STEP = 110
/** Kostum yang ditampilkan satu per satu; sisanya cukup disebut jumlahnya. */
const MINI_MAX = 8

interface SkipCelebrationProps {
  /** Kostum langka dari tes awal. */
  costume: CostumeId
  /** Kostum unit yang ikut terbuka karena unitnya dilewati. */
  bonus: CostumeId[]
  unit: UnitMeta | undefined
  onStart: (wear: boolean) => Promise<void> | void
}

/** Perayaan untuk yang lolos tes awal sampai melewati satu tahap penuh, dengan kostum langka. */
export function SkipCelebration({ costume, bonus, unit, onStart }: SkipCelebrationProps) {
  useScrollTop()
  useCueOnMount('celebrate')
  const { cat } = useStats()
  const [busy, setBusy] = useState<'wear' | 'plain' | null>(null)
  const name = t.costumes[costume].name
  const start = async (wear: boolean) => {
    setBusy(wear ? 'wear' : 'plain')
    await onStart(wear)
  }

  return (
    <main className={styles.screen}>
      <section className={cx(styles.hero, 'mizutama')} aria-hidden="true">
        <span className={styles.rays} />
        <span className={styles.glow} />
        <span className={styles.confetti}>
          {Array.from({ length: CONFETTI }, (_, index) => (
            <span key={index} style={{ '--i': index } as CSSProperties} />
          ))}
        </span>
        <span className={styles.stage}>
          <span className={styles.shadow} />
          <span className={styles.dust}>
            <span />
            <span />
            <span />
          </span>
          <span className={styles.drop}>
            <Cat stage={cat.stage} costume={costume} mood="cheer" size={250} label="" />
          </span>
        </span>
      </section>

      <div className={styles.body}>
        <span className={cx(styles.chip, styles.step)} style={delay(850)}>
          {t.skipCelebration.chip}
        </span>
        <h1 className={cx(styles.title, styles.step)} style={delay(950)}>
          {t.skipCelebration.title(unit?.code ?? '')}
        </h1>
        <p className={cx(styles.text, styles.step)} style={delay(1100)}>
          {t.skipCelebration.body}
        </p>

        <div className={cx(styles.rare, styles.step)} style={delay(1300)}>
          <span className={styles.rareLabel}>{t.skipCelebration.rare}</span>
          <span className={styles.rareName}>{name}</span>
          <span className={styles.rareNote}>{t.skipCelebration.rareNote}</span>
        </div>

        {bonus.length > 0 && (
          <div className={cx(styles.bonus, styles.step)} style={delay(1550)}>
            <span className={styles.bonusText}>{t.skipCelebration.bonus(bonus.length)}</span>
            <ul className={styles.minis}>
              {bonus.slice(0, MINI_MAX).map((id, index) => (
                <li key={id} className={styles.mini} style={delay(MINI_START + index * MINI_STEP)}>
                  <Cat
                    stage={cat.stage}
                    costume={id}
                    face
                    animated={false}
                    size={52}
                    label={t.costumes[id].name}
                  />
                </li>
              ))}
              {bonus.length > MINI_MAX && (
                <li
                  className={cx(styles.mini, styles.more)}
                  style={delay(MINI_START + MINI_MAX * MINI_STEP)}
                >
                  {t.skipCelebration.bonusMore(bonus.length - MINI_MAX)}
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      <div className={cx(styles.foot, styles.step)} style={delay(2100)}>
        <Button
          block
          autoFocus
          loading={busy === 'wear'}
          disabled={busy !== null}
          onClick={() => void start(true)}
        >
          {t.skipCelebration.wear(name)}
        </Button>
        <Button
          block
          variant="ghost"
          loading={busy === 'plain'}
          disabled={busy !== null}
          onClick={() => void start(false)}
        >
          {t.skipCelebration.start}
        </Button>
      </div>
    </main>
  )
}
