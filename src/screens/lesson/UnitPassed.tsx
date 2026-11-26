import { KobanDaily } from '@/components/app/KobanDaily'
import { Button, Cat, Icon, Jp } from '@/components/ui'
import { isPawStageId, pawStageNumberOf } from '@/domain/pawMap'
import { tahapOf } from '@/domain/city'
import type { UnitMeta } from '@/domain/content'
import { useCueOnMount } from '@/hooks/useCue'
import { useScrollTop } from '@/hooks/useScrollTop'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { course } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { Award, BadgeRow, Confetti, Sparkburst } from './Summary'
import styles from './Lesson.module.css'

function tahapOfId(id: number) {
  if (isPawStageId(id)) {
    const num = pawStageNumberOf(id) ?? 1
    return ((num - 1) % 8) + 1
  }
  const stage = course.stages.find((item) => item.id === id)
  return stage ? tahapOf(stage) : undefined
}

interface UnitPassedProps {
  label: string
  title: string
  count: { label: string; value: number }
  next: UnitMeta | null
  outcome: TestOutcome
  nextLabel: string
  /** Tujuan unit yang baru dilewati, ditampilkan sebagai kemampuan baru. */
  canDo?: string
  onNext: () => void
  onMap: () => void
}

export function UnitPassed({
  label,
  title,
  count,
  next,
  outcome,
  nextLabel,
  canDo,
  onNext,
  onMap,
}: UnitPassedProps) {
  useScrollTop()
  useCueOnMount('celebrate')
  return (
    <div className={styles.summary}>
      <div className={styles.summaryBody}>
        <Confetti />
        <div className={cx(styles.trophyRow, styles.popIn)}>
          <span className={styles.burst} aria-hidden="true" />
          <Sparkburst />
          <svg viewBox="0 0 64 64" className={styles.trophy} role="img" aria-label={label}>
            <defs>
              <clipPath id="trophy-sheen-clip">
                <path d="M18 8h28v14a14 14 0 0 1-28 0z" />
                <rect x="20" y="44" width="24" height="8" rx="3" />
              </clipPath>
              <linearGradient id="trophy-sheen-grad" x1="0%" y1="0%" x2="100%" y2="25%">
                <stop offset="0%" stopColor="var(--color-on-color)" stopOpacity="0" />
                <stop offset="45%" stopColor="var(--color-on-color)" stopOpacity="0.42" />
                <stop offset="55%" stopColor="var(--color-done-light)" stopOpacity="0.55" />
                <stop offset="100%" stopColor="var(--color-on-color)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M18 8h28v14a14 14 0 0 1-28 0z" className={styles.trophyCup} />
            <path
              d="M18 12h-6a7 7 0 0 0 7 11M46 12h6a7 7 0 0 1-7 11"
              className={styles.trophyHandle}
            />
            <path d="M28 35h8v9h-8z" className={styles.trophyStem} />
            <rect x="20" y="44" width="24" height="8" rx="3" className={styles.trophyCup} />
            <rect x="16" y="52" width="32" height="6" rx="3" className={styles.trophyBase} />
            <g clipPath="url(#trophy-sheen-clip)">
              <rect
                x="-28"
                y="4"
                width="20"
                height="52"
                fill="url(#trophy-sheen-grad)"
                className={styles.trophySheen}
              />
            </g>
          </svg>
          <Cat mood="cheer" size={110} label="" className={styles.trophyCat} />
        </div>
        <div className={cx(styles.center, styles.rise)} style={delay(200)}>
          <span className={styles.microGold}>{label}</span>
          <h1 className={cx(styles.display, styles.shine)}>{title}</h1>
          {canDo && <p className={styles.canDo}>{t.unitPassed.canDo(canDo)}</p>}
        </div>
        <div className={styles.awards}>
          <Award
            index={0}
            stat={{ label: t.unitPassed.bonus, value: `+${outcome.xpGained}`, tone: 'xp' }}
          />
          <Award
            index={1}
            stat={{
              label: t.unitPassed.score,
              value: `${Math.round(outcome.score * 100)}%`,
              tone: 'acc',
            }}
          />
          <Award
            index={2}
            stat={{ label: count.label, value: String(count.value), tone: 'time' }}
          />
        </div>
        {(outcome.kobanGained > 0 || outcome.kobanCapped) && (
          <KobanDaily
            compact
            gained={outcome.kobanGained}
            today={outcome.kobanToday}
            before={outcome.kobanBefore}
            capped={outcome.kobanCapped}
          />
        )}
        <BadgeRow badges={outcome.badges} />
        {next && (
          <div
            className={cx(styles.nextCard, styles.rise)}
            style={delay(900)}
            data-tahap={tahapOfId(next.stage)}
          >
            <span className={styles.nextNode}>
              {next.lessons[0]?.glyph ? <Jp>{next.lessons[0].glyph}</Jp> : <Icon name="star" />}
            </span>
            <span className={styles.flex}>
              <span className={styles.micro}>{t.unitPassed.next}</span>
              <span>
                {next.code} · {next.title}
              </span>
            </span>
          </div>
        )}
      </div>
      <div className={cx(styles.footer, styles.rise)} style={delay(1000)}>
        <Button block onClick={onNext} autoFocus>
          {nextLabel}
        </Button>
        {next && (
          <Button block variant="ghost" onClick={onMap}>
            {t.unitPassed.backToMap}
          </Button>
        )}
      </div>
    </div>
  )
}
