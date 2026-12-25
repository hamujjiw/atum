import { lazy, Suspense, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { BarChart } from '@/components/app/BarChart'
import { Segmented } from '@/components/app/Segmented'
import page from '@/components/app/Page.module.css'
import { Button, Cat, Icon } from '@/components/ui'
import { inCourse } from '@/domain/practice'
import { HOUR } from '@/domain/dates'
import { MASTERED_LEVEL, nextReview } from '@/domain/srs'
import { useGuestGate } from '@/hooks/useGuestGate'
import { useActiveSrs } from '@/hooks/useActiveSrs'
import { useDevicePref } from '@/hooks/useDevicePref'
import { ExamHub } from '@/screens/exam/ExamHub'
import { useStats } from '@/hooks/useStats'
import { useSrsDictionary } from '@/hooks/useSrsDictionary'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import { loadedPatternBoard, loadPatternBoard } from './patternBoardLoader'
import { PracticeModes } from './PracticeModes'
import styles from './Review.module.css'
import { WordList } from './WordList'

const LazyPatternBoard = lazy(loadPatternBoard)

function whenText(at: number, now: number) {
  const hours = Math.max(1, Math.ceil((at - now) / HOUR))
  return hours < 24 ? t.review.inHours(hours) : t.review.inDays(Math.round(hours / 24))
}

export function Review() {
  const [savedSegment, setSavedSegment] = useDevicePref('reviewSegment')
  const [searchParams, setSearchParams] = useSearchParams()
  const forced = searchParams.get('bagian')
  const segment =
    forced === 'ulangan' || forced === 'pola' || forced === 'ujian' ? forced : savedSegment
  const setSegment = (next: typeof savedSegment) => {
    setSavedSegment(next)
    if (forced) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('bagian')
      setSearchParams(nextParams, { replace: true })
    }
  }
  return (
    <main className={page.page}>
      <h1 className={page.title}>{t.review.title}</h1>
      <Segmented
        label={t.exam.segmentLabel}
        value={segment}
        options={[
          { value: 'ulangan', label: t.exam.segments.ulangan },
          { value: 'pola', label: t.exam.segments.pola },
          { value: 'ujian', label: t.exam.segments.ujian },
        ]}
        onChange={setSegment}
        className={styles.segment}
      />
      {segment === 'ujian' ? <ExamHub /> : segment === 'pola' ? <PatternPanel /> : <ReviewPanel />}
    </main>
  )
}

function PatternPanel() {
  const [Board] = useState(() => loadedPatternBoard() ?? LazyPatternBoard)
  return (
    <Suspense fallback={null}>
      <Board />
    </Suspense>
  )
}

const LEVEL_GROUPS = [[1], [2, 3], [4, 5], [MASTERED_LEVEL]]

function ReviewPanel() {
  const navigate = useNavigate()
  const { go, prompt: guestPrompt } = useGuestGate()
  const srs = useActiveSrs(true)
  const dict = useSrsDictionary(srs.items)
  const { due, dueReady, now } = useStats()
  const hasDue = due.length > 0 || !dueReady
  const items = inCourse(srs.items, dict)
  const all = Object.values(items)
  const weakCount = all.filter((item) => item.lvl <= 2).length
  const upcoming = nextReview(items, now)

  // Enam level SRS digabung jadi empat kelompok bernama, menurut jarak ulangnya (4 jam, 1 dan 3 hari, 1 dan 2 minggu, sebulan).
  const levels = LEVEL_GROUPS.map((group, index) => {
    const count = all.filter((item) =>
      group.includes(Math.min(Math.max(item.lvl, 1), MASTERED_LEVEL)),
    ).length
    const { label, hint } = t.review.levelGroups[index]!
    return {
      key: label,
      label,
      value: count,
      description: t.review.levelBar(label, count, hint),
      emphasis: index === LEVEL_GROUPS.length - 1,
    }
  })

  return (
    <>
      {all.length === 0 ? (
        <section className={styles.empty} aria-labelledby="empty-review-title">
          <span className={styles.emptyScene}>
            <Cat mascot="ace" mood="wave" expression="wink" size={112} label="" />
            <Icon name="book" size={32} className={styles.sceneBadge} />
          </span>
          <h2 id="empty-review-title" className={styles.summaryCount}>
            {t.review.emptyTitle}
          </h2>
          <p className={page.small}>{t.review.emptyHint}</p>
          <Button block className={styles.startButton} onClick={() => navigate('/belajar')}>
            {t.review.startLearning}
          </Button>
        </section>
      ) : hasDue ? (
        <section className={styles.summary} aria-label={t.review.readyNow} aria-busy={!dueReady}>
          <span className={styles.summaryCount} data-pending={!dueReady || undefined}>
            {t.review.count(due.length)}
          </span>
          <span className={page.small}>{t.review.dueMeta(weakCount)}</span>
        </section>
      ) : (
        <section className={styles.caughtUp} aria-labelledby="caught-up-title">
          <div className={styles.caughtUpHead}>
            <span className={styles.doneIcon}>
              <Icon name="check" size={26} />
            </span>
            <h2 id="caught-up-title" className={styles.summaryCount}>
              {t.review.doneTitle}
            </h2>
          </div>
          {upcoming && (
            <span className={page.small}>
              {t.review.next(upcoming.count, whenText(upcoming.at, now))}
            </span>
          )}
        </section>
      )}

      {all.length > 0 && (
        <PracticeModes
          now={now}
          main={
            hasDue ? (
              <Button block onClick={() => go('/ulangan/sesi')}>
                {t.review.start}
              </Button>
            ) : (
              <Button block onClick={() => navigate('/belajar')}>
                {t.review.continueLearning}
              </Button>
            )
          }
        />
      )}

      {all.length > 0 && (
        <section className={styles.levels} aria-labelledby="levels-title">
          <div className={page.cardHead}>
            <h2 id="levels-title" className={page.cardTitle}>
              {t.review.levels}
            </h2>
          </div>
          <BarChart bars={levels} caption={t.review.levels} />
          <p className={cx(page.small, styles.levelsHint)}>{t.review.levelsHint}</p>
        </section>
      )}

      <WordList />
      {guestPrompt}
    </>
  )
}
