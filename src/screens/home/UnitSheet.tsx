import { UnitCostumeCard } from '@/components/app/CostumeReward'
import { BottomSheet, Button, Icon } from '@/components/ui'
import { UNIT_COSTUMES, unitPieces } from '@/domain/costume'
import type { UnitView } from '@/domain/courseView'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { t } from '@/strings/id'
import styles from './Home.module.css'

interface UnitSheetProps {
  unit: UnitView | null
  onClose: () => void
  onStart: (unit: UnitView) => void
  onSkip: (unit: UnitView) => void
}

export function UnitSheet({ unit, onClose, onStart, onSkip }: UnitSheetProps) {
  const { progress } = useAppState()
  const costume = unit ? UNIT_COSTUMES[unit.meta.id] : undefined
  const current = unit?.lessons.find((lesson) => lesson.status === 'current')
  const canSkip =
    unit?.status === 'current' && unit.test.status === 'locked' && unit.meta.test.playable
  return (
    <BottomSheet
      open={unit !== null}
      onClose={onClose}
      title={unit ? `${unit.meta.code} · ${unit.meta.title}` : ''}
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
        <div className={styles.sheetBody} data-tahap={unit.meta.stage}>
          <p className={styles.muted}>{unit.meta.goal}</p>
          {costume && (
            <UnitCostumeCard
              costume={costume}
              pieces={unitPieces(unit.meta, progress)}
              owned={progress.units[unit.meta.id]?.status === 'completed'}
            />
          )}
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
                      ` · ${t.summary.sessionProgress(lesson.sessionsDone, lesson.meta.sessions)}`}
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
          {canSkip && (
            <p className={styles.small}>
              {t.lessonCard.skipBody}
              {costume && ` ${t.puzzle.skipHint}`}
            </p>
          )}
        </div>
      )}
    </BottomSheet>
  )
}
