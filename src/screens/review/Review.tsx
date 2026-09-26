import { useNavigate } from 'react-router'
import { BarChart } from '@/components/app/BarChart'
import page from '@/components/app/Page.module.css'
import { Button, Cat, Icon, Jp } from '@/components/ui'
import type { ItemType } from '@/domain/content'
import { reviewXp } from '@/domain/goals'
import { HOUR } from '@/domain/dates'
import { MASTERED_LEVEL, nextReview, REVIEW_SESSION_SIZE } from '@/domain/srs'
import { useAppState } from '@/hooks/useAppState'
import { useStats } from '@/hooks/useStats'
import { itemsById } from '@/services/local/contentService'
import { CatNap } from '@/components/app/CatNap'
import { t } from '@/strings/id'
import { PracticeModes } from './PracticeModes'
import styles from './Review.module.css'
import { WordList } from './WordList'

const GROUPS: { type: ItemType; glyph: string; tone: string }[] = [
  { type: 'kana', glyph: 'あ', tone: 'kana' },
  { type: 'vocab', glyph: 'ほん', tone: 'vocab' },
  { type: 'pattern', glyph: '〜は', tone: 'pattern' },
  { type: 'kanji', glyph: '字', tone: 'kanji' },
]

function whenText(at: number, now: number) {
  const hours = Math.max(1, Math.ceil((at - now) / HOUR))
  return hours < 24 ? t.review.inHours(hours) : t.review.inDays(Math.round(hours / 24))
}

export function Review() {
  const navigate = useNavigate()
  const { srs } = useAppState()
  const { due, now, cat } = useStats()
  const all = Object.values(srs.items)
  const session = Math.min(due.length, REVIEW_SESSION_SIZE)
  const upcoming = nextReview(srs.items, now)

  const counts = GROUPS.map((group) => ({
    ...group,
    count: due.filter((id) => itemsById[id]?.type === group.type).length,
  }))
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
          <Cat stage={cat.stage} mood="sleep" size={150} label="" />
          <p className={page.muted}>{t.review.nothingYet}</p>
          <Button onClick={() => navigate('/belajar')}>{t.review.startLearning}</Button>
        </section>
      ) : due.length > 0 ? (
        <section className={`${styles.hero} mizutama`}>
          <span className={styles.heroSub}>{t.review.readyNow}</span>
          <span className={styles.heroCount}>{t.review.count(due.length)}</span>
          <span className={styles.heroSmall}>
            {t.review.estimate(Math.max(1, Math.round((session * 25) / 60)), reviewXp(session))}
          </span>
          <Cat stage={cat.stage} mood="cheer" size={104} label="" className={styles.heroCat} />
          <Button
            variant="secondary"
            className={styles.heroButton}
            onClick={() => navigate('/ulangan/sesi')}
          >
            {t.review.start}
          </Button>
          {due.length > REVIEW_SESSION_SIZE && (
            <span className={styles.heroSmall}>{t.review.sessionSize(REVIEW_SESSION_SIZE)}</span>
          )}
        </section>
      ) : (
        <section className={`${styles.hero} ${styles.heroDone}`}>
          <div className={styles.doneText}>
            <span className={styles.doneTitle}>{t.review.doneTitle}</span>
            <span className={page.small}>{t.review.empty}</span>
          </div>
          <CatNap label="" />
        </section>
      )}

      {due.length > 0 && (
        <ul className={page.list}>
          {counts
            .filter((group) => group.count > 0)
            .map((group) => (
              <li key={group.type}>
                <Jp className={`${styles.glyph} ${styles[group.tone]}`}>{group.glyph}</Jp>
                <span className={page.grow}>{t.review.groups[group.type]}</span>
                <span className={styles.groupCount}>{group.count}</span>
              </li>
            ))}
        </ul>
      )}

      {all.length > 0 && <PracticeModes now={now} />}

      <WordList />

      {all.length > 0 && (
        <section className={page.card}>
          <div className={page.between}>
            <h2 className={styles.cardTitle}>{t.review.levels}</h2>
            <span className={page.small}>{t.review.itemCount(all.length)}</span>
          </div>
          <BarChart bars={levels} caption={t.review.levels} />
        </section>
      )}

      {upcoming && due.length === 0 && (
        <p className={styles.next}>
          <Icon name="review" size={20} />
          {t.review.next(upcoming.count, whenText(upcoming.at, now))}
        </p>
      )}
    </main>
  )
}
