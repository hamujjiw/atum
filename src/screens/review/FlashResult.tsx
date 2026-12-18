import type { ReactNode } from 'react'
import player from '@/components/player/Player.module.css'
import { Cat, Icon } from '@/components/ui'
import type { FlashMissed } from '@/domain/flash'
import { cx } from '@/lib/cx'
import { Sparkburst } from '@/screens/lesson/Summary'
import type { FlashOutcome } from '@/services/types'
import { t } from '@/strings'
import styles from './Flash.module.css'

/** Layar hasil Tantangan Kilat (kata dan huruf) yang selaras dengan perayaan Paw. */
export function FlashResult({
  score,
  outcome,
  missed,
  actions,
}: {
  score: number
  outcome: FlashOutcome
  missed?: readonly FlashMissed[]
  actions: ReactNode
}) {
  const best = Math.max(outcome.previousBest, score)
  const hasMissed = Boolean(missed && missed.length > 0)
  return (
    <div className={cx(player.screen, styles.result, hasMissed && styles.resultHasMissed)}>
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
        {hasMissed && missed && (
          <section className={styles.missedCard} aria-labelledby="flash-missed-title">
            <h2 id="flash-missed-title" className={styles.missedTitle}>
              {t.review.flash.missedTitle}
            </h2>
            <ul className={styles.missedList}>
              {missed.map((item) => (
                <li key={`${item.prompt}::${item.answer}`} className={styles.missedRow}>
                  <span
                    className={cx(styles.missedPrompt, item.promptJa && 'notranslate')}
                    lang={item.promptJa ? 'ja' : undefined}
                    translate={item.promptJa ? 'no' : undefined}
                  >
                    {item.prompt}
                  </span>
                  <span className={styles.missedPair}>
                    <span
                      className={cx(styles.missedPicked, item.pickedJa && 'notranslate')}
                      lang={item.pickedJa ? 'ja' : undefined}
                      translate={item.pickedJa ? 'no' : undefined}
                    >
                      {item.picked}
                    </span>
                    <span className={styles.missedArrow} aria-hidden="true">
                      →
                    </span>
                    <span
                      className={cx(styles.missedAnswer, item.answerJa && 'notranslate')}
                      lang={item.answerJa ? 'ja' : undefined}
                      translate={item.answerJa ? 'no' : undefined}
                    >
                      {item.answer}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <div className={cx(player.foot, styles.resultFoot)}>{actions}</div>
    </div>
  )
}
