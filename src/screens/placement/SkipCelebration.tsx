import { useState, type CSSProperties } from 'react'
import { Button, Cat } from '@/components/ui'
import type { UnitMeta } from '@/domain/content'
import type { SetId } from '@/domain/costume'
import { useCueOnMount } from '@/hooks/useCue'
import { useScrollTop } from '@/hooks/useScrollTop'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { t } from '@/strings'
import styles from './SkipCelebration.module.css'

const CONFETTI = 24

interface SkipCelebrationProps {
  /** Barang langka dari tes awal. */
  item: SetId
  unit: Pick<UnitMeta, 'code'> | undefined
  title?: string
  onStart: (wear: boolean) => Promise<void> | void
}

/** Perayaan untuk yang lolos tes awal sampai melewati satu tahap penuh, dengan barang langka. */
export function SkipCelebration({ item, unit, title, onStart }: SkipCelebrationProps) {
  useScrollTop()
  useCueOnMount('celebrate')
  const [busy, setBusy] = useState<'wear' | 'plain' | null>(null)
  const name = t.sets[item].name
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
            <Cat wear={item} mood="cheer" size={250} label="" />
          </span>
        </span>
      </section>

      <div className={styles.body}>
        <h1 className={cx(styles.title, styles.step)} style={delay(950)}>
          {title ?? t.skipCelebration.title(unit?.code.padStart(2, '0') ?? '01')}
        </h1>

        <div className={cx(styles.rare, styles.step)} style={delay(1300)}>
          <span className={styles.rareLabel}>{t.skipCelebration.rare}</span>
          <span className={styles.rareName}>{name}</span>
        </div>
      </div>

      <div className={cx(styles.foot, styles.step)} style={delay(1700)}>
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
