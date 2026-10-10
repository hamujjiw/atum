import { Button, Cat, ProgressBar } from '@/components/ui'
import { CAT_STAGES, catGrowth, STAGE_LEVEL, type CatStage } from '@/domain/catGrowth'
import { useCueOnMount } from '@/hooks/useCue'
import { useScrollTop } from '@/hooks/useScrollTop'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { formatNumber, t } from '@/strings/id'
import styles from './Lesson.module.css'
import { Sparkburst } from './Summary'

interface CatGrewProps {
  from: CatStage
  xp: number
  onContinue: () => void
}

const lineupSize: Record<CatStage, number> = {
  bayi: 34,
  anak: 44,
  remaja: 50,
  muda: 56,
  dewasa: 62,
}

export function CatGrew({ from, xp, onContinue }: CatGrewProps) {
  const growth = catGrowth(xp)
  const reached = CAT_STAGES.indexOf(growth.stage)
  useScrollTop()
  useCueOnMount('celebrate')
  return (
    <div className={styles.summary}>
      <div className={cx(styles.growHero, 'mizutama')}>
        <span className={cx(styles.growChip, styles.rise)}>{t.catGrew.chip(growth.level)}</span>
        <div className={cx(styles.growCat, styles.popIn)} style={delay(150)}>
          <span className={cx(styles.burst, styles.burstLight)} aria-hidden="true" />
          <Sparkburst />
          <Cat stage={growth.stage} mood="cheer" size={200} label={t.cat.stageLong[growth.stage]} />
        </div>
      </div>
      <div className={styles.summaryBody}>
        <div className={cx(styles.center, styles.rise)} style={delay(400)}>
          <span className={styles.microInk}>
            {t.catGrew.from(t.cat.stageLong[from], t.cat.stageLong[growth.stage])}
          </span>
          <h1 className={styles.title}>{t.catGrew.title(t.cat.age(growth.ageMonths))}</h1>
          <p className={styles.muted}>{t.catGrew.body[growth.stage]}</p>
        </div>
        <div className={cx(styles.listCard, styles.rise)} style={delay(650)}>
          <div className={styles.lineup}>
            {CAT_STAGES.map((stage, index) => (
              <span
                key={stage}
                className={cx(styles.lineupItem, index > reached && styles.lineupLocked)}
              >
                <Cat stage={stage} size={lineupSize[stage]} animated={false} label="" />
                <span className={cx(index === reached && styles.inkText)}>
                  {t.cat.stage[stage]}
                </span>
              </span>
            ))}
          </div>
          {growth.next && (
            <div className={styles.listRowPlain}>
              <ProgressBar
                value={growth.progressToNext}
                label={t.catGrew.toNext(t.cat.stageLong[growth.next])}
                tone="primary"
              />
              <span className={styles.rowTop}>
                <span className={styles.small}>
                  {t.cat.stageAt(t.cat.stageLong[growth.next], STAGE_LEVEL[growth.next])}
                </span>
                <span className={styles.small}>{formatNumber(xp)} XP</span>
              </span>
            </div>
          )}
        </div>
      </div>
      <div className={cx(styles.footer, styles.rise)} style={delay(800)}>
        <Button block onClick={onContinue} autoFocus>
          {t.common.continue}
        </Button>
      </div>
    </div>
  )
}
