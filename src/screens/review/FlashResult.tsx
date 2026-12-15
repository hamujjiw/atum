import type { ReactNode } from 'react'
import player from '@/components/player/Player.module.css'
import { Cat, Icon } from '@/components/ui'
import { cx } from '@/lib/cx'
import { Sparkburst } from '@/screens/lesson/Summary'
import type { FlashOutcome } from '@/services/types'
import { t } from '@/strings'
import styles from './Flash.module.css'

/** Layar hasil Tantangan Kilat (kata dan huruf) yang selaras dengan perayaan Paw. */
export function FlashResult({
  score,
  outcome,
  actions,
}: {
  score: number
  outcome: FlashOutcome
  actions: ReactNode
}) {
  const best = Math.max(outcome.previousBest, score)
  return (
    <div className={cx(player.screen, styles.result)}>
      <div className={styles.resultBody}>
        <div className={styles.resultStage}>
          <Sparkburst />
          <Cat
            mood={outcome.record ? 'cheer' : 'happy'}
            expression={outcome.record ? 'smug' : 'happy'}
            size={132}
            label=""
          />
        </div>
        <span className={styles.kicker}>
          {outcome.record ? t.review.flash.recordTitle : t.review.flash.doneTitle}
        </span>
        <p className={styles.resultLine}>{t.review.flash.result(score)}</p>
        <div className={styles.statGrid}>
          <div className={cx(styles.statCard, styles.statPrimary)}>
            <span className={styles.statLabel}>{t.review.flash.score}</span>
            <strong className={styles.statValue}>{score}</strong>
          </div>
          <div className={cx(styles.statCard, outcome.record && styles.statGold)}>
            <span className={styles.statLabel}>{t.review.flash.bestLabel}</span>
            <strong className={styles.statValue}>
              {outcome.record && <Icon name="trophy" size={16} />}
              {best}
            </strong>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>{t.review.flash.xpLabel}</span>
            <strong className={styles.statValue}>+{outcome.xpGained}</strong>
          </div>
        </div>
        {outcome.record && outcome.previousBest > 0 && (
          <span className={styles.muted}>{t.review.flash.previous(outcome.previousBest)}</span>
        )}
      </div>
      <div className={cx(player.foot, styles.resultFoot)}>{actions}</div>
    </div>
  )
}
