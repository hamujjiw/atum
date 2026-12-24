import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { eventCopy } from '@/components/app/eventCopy'
import { EVENT_SCENES, EVENT_STAMPS } from '@/components/app/eventScenes'
import { EVENT_STORIES } from '@/components/app/eventStories'
import { EventStory } from '@/components/app/EventStory'
import page from '@/components/app/Page.module.css'
import { Button, Cat, Icon, IconButton, Jp } from '@/components/ui'
import { PAW_PAD, PAW_TOES } from '@/components/ui/pawShape'
import { emptyCloset, kobanToday, CLOSET_VERSION } from '@/domain/closet'
import { localDate } from '@/domain/dates'
import { kanaPassed } from '@/domain/kanaGate'
import {
  dailyTodayTasks,
  EVENT_TASKS,
  eventProgress,
  type EventTaskId,
} from '@/domain/seasonalEvent'
import { useDailyCap } from '@/hooks/useAccess'
import { useAppState } from '@/hooks/useAppState'
import { useEventSheet } from '@/hooks/useEventSheet'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import { t } from '@/strings'
import styles from './EventPage.module.css'

function PawStampGlyph() {
  return (
    <svg width="20" height="20" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
      {PAW_TOES.map((toe, i) => (
        <ellipse
          key={i}
          cx={toe.cx}
          cy={toe.cy}
          rx={toe.rx}
          ry={toe.ry}
          transform={`rotate(${toe.rotate} ${toe.cx} ${toe.cy})`}
        />
      ))}
      <path d={PAW_PAD} />
    </svg>
  )
}

function GiftGlyph() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
    </svg>
  )
}

export function EventPage() {
  const dailyCap = useDailyCap()
  const navigate = useNavigate()
  const location = useLocation()
  const state = useAppState()
  const stats = useStats()
  const eventCtx = useEventSheet()
  const today = eventCtx?.today ?? localDate()
  const closet = state.user?.closet ?? emptyCloset(CLOSET_VERSION)
  const progress = eventCtx?.progress ?? eventProgress(closet, today)
  const copy = eventCopy(progress?.event.id)
  const markSeen = eventCtx?.markSeen

  const pawOpen = kanaPassed(state.progress.kana)
  const learnPath = pawOpen ? '/belajar' : '/kana'

  const themeKey = progress?.event.id.replace(/-\d+$/, '')
  const story = useMemo(() => (themeKey ? EVENT_STORIES[themeKey]?.() : undefined), [themeKey])
  const [reading, setReading] = useState(!eventCtx?.storyRead)
  const closeStory = () => {
    eventCtx?.markStoryRead()
    setReading(false)
  }

  useEffect(() => {
    markSeen?.()
  }, [markSeen])

  const goBack = () => {
    const fromApp = Boolean((location.state as { fromApp?: boolean } | null)?.fromApp)
    const idx = (window.history.state as { idx?: number } | null)?.idx
    if (fromApp || (typeof idx === 'number' && idx > 0)) void navigate(-1)
    else void navigate(learnPath)
  }

  const taskLabel = (task: EventTaskId): string =>
    task === 'ulangan' && !pawOpen ? copy.taskKanaReviewFull : copy.taskFull[task]

  const taskAction = (task: EventTaskId): { label: string; to: string } =>
    task === 'ulangan'
      ? pawOpen
        ? { label: copy.actionReview, to: '/ulangan?bagian=ulangan' }
        : { label: copy.actionKanaReview, to: '/kana' }
      : { label: copy.actionLearn, to: learnPath }

  if (progress) {
    const setId = progress.event.rewardSet
    const theme = progress.event.id.replace(/-\d+$/, '')
    const scene = EVENT_SCENES[theme]?.()
    const stampArt = EVENT_STAMPS[theme]
    const isWearing = closet.wear === setId
    const progressText = progress.unlocked
      ? copy.pointsUnlocked(progress.points, progress.target)
      : copy.pointsLabel(progress.points, progress.target)

    const wearNow = async () => {
      await progressService.setWear(setId)
    }

    return (
      <div className={styles.screen} data-event-page="active">
        {story && copy.comic && reading && (
          <EventStory
            title={t.sets[setId].name}
            panels={story}
            lines={copy.comic}
            nextLabel={copy.comicNext}
            doneLabel={copy.comicDone}
            onDone={closeStory}
          />
        )}
        <header className={page.topBar}>
          <IconButton icon="chevronLeft" label={copy.back} onClick={goBack} />
          <h1 className={page.topTitle}>
            {copy.titlePrefix} <span lang="ja">{copy.titleJp}</span>
          </h1>
          <span aria-hidden="true" />
        </header>

        <main className={styles.body}>
          <section className={styles.stage}>
            <div className={scene ? styles.stageScene : styles.stageHalo}>
              {scene && (
                <svg
                  className={styles.sceneArt}
                  viewBox="0 0 560 250"
                  preserveAspectRatio="xMidYMax slice"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: scene }}
                />
              )}
              <Cat
                wear={setId}
                mood="happy"
                expression="starry"
                size={scene ? 208 : 156}
                interactive
                label={t.sets[setId].name}
              />
            </div>
            <div className={styles.stageMeta}>
              <span className={styles.metaRow}>
                <span className={styles.untilChip} data-event-until>
                  <Icon name="clock" size={14} />
                  {copy.until}
                </span>
                <span className={styles.kicker}>{copy.stageKicker}</span>
              </span>
              <h2 className={styles.setName}>
                {t.sets[setId].name}
                {!scene && (
                  <>
                    {' '}
                    (<span lang="ja">{copy.titleJp}</span>)
                  </>
                )}
              </h2>
              <p className={styles.setLine}>{copy.story ?? t.sets[setId].line}</p>
              {story && copy.comic && (
                <button
                  type="button"
                  className={styles.actionLink}
                  onClick={() => setReading(true)}
                >
                  {copy.comicAgain}
                  <Icon name="chevronRight" size={14} />
                </button>
              )}
              {copy.phrase && (
                <div className={styles.phrase}>
                  <Jp className={styles.phraseJp}>
                    <>
                      {copy.phrase.parts.map(([text, reading], i) =>
                        reading ? (
                          <ruby key={i}>
                            {text}
                            <rt>{reading}</rt>
                          </ruby>
                        ) : (
                          text
                        ),
                      )}
                    </>
                  </Jp>
                  <span>{copy.phrase.meaning}</span>
                </div>
              )}
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardHead}>
              <h2 className={styles.cardTitle}>{copy.todayHeading}</h2>
              <span className={styles.cardSub}>
                {copy.todayDoneSub(progress.todayDone, progress.todayTotal)}
              </span>
            </div>

            <ul className={styles.missionList}>
              {EVENT_TASKS.map((task) => {
                const done = progress.todayTasks[task]
                const action = taskAction(task)
                return (
                  <li key={task} className={cx(styles.missionRow, done && styles.missionRowDone)}>
                    <span className={cx(styles.check, done && styles.checkDone)} aria-hidden="true">
                      {done && <Icon name="check" size={13} strokeWidth={3.2} />}
                    </span>
                    <span className={styles.missionText}>
                      {taskLabel(task)}
                      <span className="sr-only">, {done ? copy.statusDone : copy.statusTodo}</span>
                    </span>
                    <span className={cx(styles.reward, done && styles.rewardDone)}>
                      {copy.pointReward}
                    </span>
                    {!done && (
                      <button
                        type="button"
                        className={styles.actionLink}
                        onClick={() => void navigate(action.to)}
                      >
                        {action.label}
                        <Icon name="chevronRight" size={14} />
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>

          <section className={styles.card}>
            <div className={styles.cardHead}>
              <div className={styles.cardHeadText}>
                <h2 className={styles.cardTitle}>{copy.stampTitle}</h2>
                <p className={styles.cardSub}>
                  {progress.unlocked
                    ? copy.stampUnlockedSub
                    : copy.stampSub(progress.points, progress.target)}
                </p>
              </div>
              <span className={cx(styles.badge, progress.unlocked && styles.badgeDone)}>
                {progress.points}/{progress.target}
              </span>
            </div>

            <div
              className={cx(styles.stampGrid, progress.target === 12 && styles.stampGridSix)}
              data-event-stamps
              role="progressbar"
              aria-valuenow={progress.points}
              aria-valuemin={0}
              aria-valuemax={progress.target}
              aria-label={progressText}
            >
              {Array.from({ length: progress.target }, (_, idx) => {
                const n = idx + 1
                const stamped = n <= progress.points
                const isFinal = n === progress.target
                return (
                  <span
                    key={n}
                    className={cx(
                      styles.stampSlot,
                      stamped && styles.stampFilled,
                      isFinal && styles.stampFinal,
                    )}
                    data-stamped={stamped || undefined}
                    aria-label={
                      isFinal
                        ? copy.stampRewardSlot
                        : stamped
                          ? copy.stampFilledSlot(n)
                          : copy.stampEmptySlot(n)
                    }
                  >
                    {stamped ? (
                      isFinal ? (
                        <Icon name="star" size={18} />
                      ) : stampArt ? (
                        <svg
                          className={styles.stampArt}
                          viewBox="0 0 32 32"
                          aria-hidden="true"
                          dangerouslySetInnerHTML={{ __html: stampArt }}
                        />
                      ) : (
                        <PawStampGlyph />
                      )
                    ) : isFinal ? (
                      <GiftGlyph />
                    ) : (
                      n
                    )}
                  </span>
                )
              })}
            </div>

            {progress.unlocked &&
              (isWearing ? (
                <div className={styles.unlockActions}>
                  <Button
                    block
                    variant="secondary"
                    onClick={() => void navigate('/lemari?tab=event')}
                  >
                    {copy.wearing}, {copy.viewCloset}
                  </Button>
                </div>
              ) : (
                <div className={styles.unlockActions}>
                  <Button block onClick={() => void wearNow()}>
                    {copy.wearNow}
                  </Button>
                </div>
              ))}
          </section>

          <p className={styles.footnote}>{copy.returnsNote}</p>
        </main>
      </div>
    )
  }

  // Di luar masa event: halaman tetap tersedia sebagai pusat ritme & misi harian yang tenang.
  const earnedToday = kobanToday(closet, today)
  const capped = earnedToday >= dailyCap
  const dailyDone = dailyTodayTasks(closet, today, stats.goalDone >= stats.goal)
  const doneCount = EVENT_TASKS.filter((task) => dailyDone[task]).length

  return (
    <div className={styles.screen} data-event-page="daily">
      <header className={page.topBar}>
        <IconButton icon="chevronLeft" label={copy.back} onClick={goBack} />
        <h1 className={page.topTitle}>{copy.dailyPageTitle}</h1>
        <span aria-hidden="true" />
      </header>

      <main className={styles.body}>
        <section className={cx(styles.stage, styles.stageCalm)}>
          <div className={cx(styles.stageHalo, styles.stageHaloCompact)}>
            <Cat size={116} interactive label="" />
          </div>
          <div className={styles.stageMeta}>
            <span className={styles.kicker}>{copy.dailyKicker}</span>
            <h2 className={styles.setName}>
              {capped
                ? copy.dailyKobanCapped(dailyCap)
                : copy.dailyKobanStatus(earnedToday, dailyCap)}
            </h2>
            <p className={styles.setLine}>
              {capped ? copy.dailyKobanCappedDesc : copy.dailyKobanDesc(dailyCap)}
            </p>
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle}>{copy.todayHeading}</h2>
            <span className={styles.cardSub}>
              {copy.todayDoneSub(doneCount, EVENT_TASKS.length)}
            </span>
          </div>

          <ul className={styles.missionList}>
            {EVENT_TASKS.map((task) => {
              const done = dailyDone[task]
              const action = taskAction(task)
              return (
                <li key={task} className={cx(styles.missionRow, done && styles.missionRowDone)}>
                  <span className={cx(styles.check, done && styles.checkDone)} aria-hidden="true">
                    {done && <Icon name="check" size={13} strokeWidth={3.2} />}
                  </span>
                  <span className={styles.missionText}>
                    {taskLabel(task)}
                    <span className="sr-only">, {done ? copy.statusDone : copy.statusTodo}</span>
                  </span>
                  <span className={cx(styles.reward, done && styles.rewardDone)}>
                    {done ? copy.dailyRewardDone : copy.dailyRewardTodo}
                  </span>
                  {!done && (
                    <button
                      type="button"
                      className={styles.actionLink}
                      onClick={() => void navigate(action.to)}
                    >
                      {action.label}
                      <Icon name="chevronRight" size={14} />
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </section>

        <p className={styles.footnote}>{copy.dailyFootnote}</p>
      </main>
    </div>
  )
}
