import { useEffect } from 'react'
import { BottomSheet, Button, Icon } from '@/components/ui'
import { tahapOf } from '@/domain/city'
import {
  CAFE_CHECK_PATH,
  CAFE_PATH,
  CAFE_UNIT,
  cafeAvailable,
  cafeCheckReady,
  cafeKey,
} from '@/domain/cafe'
import type { UnitView } from '@/domain/courseView'
import { useAppState } from '@/hooks/useAppState'
import { useNow } from '@/hooks/useNow'
import { useNavigate } from 'react-router'
import { course, loadStories, storyTitleOf } from '@/services/local/contentService'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './Home.module.css'

interface UnitSheetProps {
  unit: UnitView | null
  onClose: () => void
  onStart: (unit: UnitView) => void
  onSkip: (unit: UnitView) => void
}

export function UnitSheet({ unit, onClose, onStart, onSkip }: UnitSheetProps) {
  const stage = unit ? course.stages.find((item) => item.id === unit.meta.stage) : undefined
  const navigate = useNavigate()
  const { progress } = useAppState()
  const now = useNow()
  const showCafe = unit?.meta.id === CAFE_UNIT && cafeAvailable(course, progress)
  const practiced = progress.lessons[cafeKey('practice')]
  const checked = progress.lessons[cafeKey('delayed')]
  const hasStory = unit?.status === 'completed' && storyTitleOf(unit.meta.id) !== undefined
  // Isi cerita diambil begitu tombolnya terlihat, supaya cerita langsung terbuka saat diketuk.
  useEffect(() => {
    if (hasStory) loadStories().catch(() => undefined)
  }, [hasStory])
  const current = unit?.lessons.find((lesson) => lesson.status === 'current')
  const canSkip =
    unit?.status === 'current' && unit.test.status === 'locked' && unit.meta.test.playable
  return (
    <BottomSheet
      open={unit !== null}
      onClose={onClose}
      title={unit ? `${unit.meta.code}: ${unit.meta.title}` : ''}
      footer={
        unit && unit.status === 'current' ? (
          <>
            <Button block variant="stage" onClick={() => onStart(unit)}>
              {current && current.index > 0 ? t.common.resume : t.common.start}
            </Button>
            {canSkip && (
              <Button block variant="ghost" onClick={() => onSkip(unit)}>
                {t.lessonCard.skip}
              </Button>
            )}
          </>
        ) : undefined
      }
    >
      {unit && (
        <div className={styles.sheetBody} data-tahap={stage && tahapOf(stage)}>
          {unit.meta.goal.trim() && (
            <div className={styles.goalCard}>
              <span className={styles.goalIcon} aria-hidden="true">
                <Icon name="flag" size={18} />
              </span>
              <p className={styles.goalText}>{t.unitPassed.willCanDo(unit.meta.goal)}</p>
            </div>
          )}
          {showCafe && (
            <>
              <Button block variant="secondary" onClick={() => navigate(CAFE_PATH)}>
                {t.cafe.practiceTitle}
              </Button>
              {practiced && (
                <p className={styles.small}>
                  {practiced.bestAccuracy === 1 ? t.cafe.firstMatched : t.cafe.firstUnconfirmed}
                </p>
              )}
              {checked ? (
                <p className={styles.small}>
                  {checked.bestAccuracy === 1 ? t.cafe.delayedMatched : t.cafe.delayedUnconfirmed}
                </p>
              ) : cafeCheckReady(progress, now) ? (
                <Button block variant="secondary" onClick={() => navigate(CAFE_CHECK_PATH)}>
                  {t.cafe.delayedTitle}
                </Button>
              ) : (
                practiced && <p className={styles.small}>{t.cafe.dueLater}</p>
              )}
            </>
          )}
          {hasStory && (
            <Button block variant="secondary" onClick={() => navigate(`/cerita/${unit.meta.id}`)}>
              <Icon name="book" size={20} />
              {t.story.open}
            </Button>
          )}
          <p className={styles.small}>{t.lessonCard.canDoList}</p>
          <ol className={styles.lessonList}>
            {unit.lessons.map((lesson) => (
              <li
                key={lesson.meta.id}
                className={cx(lesson.status === 'current' && styles.lessonCurrent)}
              >
                <span className={cx(styles.lessonDot, styles[`dot_${lesson.status}`])}>
                  <Icon
                    name={
                      lesson.status === 'done'
                        ? 'check'
                        : lesson.status === 'locked'
                          ? 'lock'
                          : 'star'
                    }
                    size={16}
                    strokeWidth={2.6}
                  />
                </span>
                <span className={styles.lessonText}>
                  <span>{lesson.meta.title}</span>
                  <span className={styles.small}>
                    {t.lessonCard.status[lesson.status]}
                    {lesson.meta.sessions > 1 &&
                      `, ${t.summary.sessionProgress(lesson.sessionsDone, lesson.meta.sessions)}`}
                  </span>
                </span>
              </li>
            ))}
            <li>
              <span className={cx(styles.lessonDot, styles[`dot_${unit.test.status}`])}>
                <Icon name="trophy" size={16} strokeWidth={2.4} />
              </span>
              <span className={styles.lessonText}>
                <span>{t.lessonCard.testTitle}</span>
                <span className={styles.small}>{t.lessonCard.testBody}</span>
              </span>
            </li>
          </ol>
          {canSkip && <p className={styles.small}>{t.lessonCard.skipBody}</p>}
        </div>
      )}
    </BottomSheet>
  )
}
