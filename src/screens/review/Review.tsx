import { useNavigate } from 'react-router'
import { BarChart } from '@/components/app/BarChart'
import page from '@/components/app/Page.module.css'
import { Button, Cat } from '@/components/ui'
import { inCourse } from '@/domain/practice'
import { HOUR } from '@/domain/dates'
import { MASTERED_LEVEL, nextReview } from '@/domain/srs'
import { useAppState } from '@/hooks/useAppState'
import { useStats } from '@/hooks/useStats'
import { itemsById } from '@/services/local/contentService'
import { CatNap } from '@/components/app/CatNap'
import { TabHost } from '@/components/app/TabHost'
import { t } from '@/strings'
import { PracticeModes } from './PracticeModes'
import styles from './Review.module.css'
import { WordList } from './WordList'

function whenText(at: number, now: number) {
  const hours = Math.max(1, Math.ceil((at - now) / HOUR))
  return hours < 24 ? t.review.inHours(hours) : t.review.inDays(Math.round(hours / 24))
}

export function Review() {
  const navigate = useNavigate()
  const { srs } = useAppState()
  const { due, now } = useStats()
  const items = inCourse(srs.items, itemsById)
  const all = Object.values(items)
  const upcoming = nextReview(items, now)

  const levels = Array.from({ length: MASTERED_LEVEL }, (_, index) => {
    const level = index + 1
    const count = all.filter((item) => item.lvl === level).length
    return {
      key: String(level),
      label: t.review.levelShort(level),
      value: count,
      description: t.review.levelBar(level, count),
    }
  })

  return (
    <main className={page.page}>
      <h1 className={page.title}>{t.review.title}</h1>

      {all.length === 0 ? (
        <section className={styles.empty}>
          <Cat mood="sleep" size={150} label="" />
          <p className={page.muted}>{t.review.nothingYet}</p>
          <Button onClick={() => navigate('/belajar')}>{t.review.startLearning}</Button>
        </section>
      ) : due.length > 0 ? (
        <section className={`${styles.hero} mizutama`}>
          <span className={styles.heroSub}>{t.review.readyNow}</span>
          <span className={styles.heroCount}>{t.review.count(due.length)}</span>
          <Cat mood="cheer" size={104} label="" className={styles.heroCat} />
          <Button
            variant="secondary"
            className={styles.heroButton}
            onClick={() => navigate('/ulangan/sesi')}
          >
            {t.review.start}
          </Button>
        </section>
      ) : (
        <section className={`${styles.hero} ${styles.heroDone}`}>
          <div className={styles.doneText}>
            <span className={styles.doneTitle}>{t.review.doneTitle}</span>
            {upcoming && (
              <span className={page.small}>
                {t.review.next(upcoming.count, whenText(upcoming.at, now))}
              </span>
            )}
          </div>
          <CatNap label="" />
        </section>
      )}
      <TabHost
        tab="ulangan"
        lines={
          all.length === 0 ? [] : due.length > 0 ? [t.hosts.due(due.length)] : [t.hosts.nothingDue]
        }
      />

      {all.length > 0 && <PracticeModes now={now} />}

      <WordList />

      {all.length > 0 && (
        <section className={page.card}>
          <div className={page.cardHead}>
            <h2 className={page.cardTitle}>{t.review.levels}</h2>
          </div>
          <BarChart bars={levels} caption={t.review.levels} />
        </section>
      )}
    </main>
  )
}
