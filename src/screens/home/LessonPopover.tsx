import { useEffect } from 'react'
import { Button, IconButton } from '@/components/ui'
import type { LessonView, UnitView } from '@/domain/courseView'
import { XP } from '@/domain/goals'
import { t } from '@/strings/id'
import { nextSessionIndex, toePosition } from './mapLayout'
import styles from './PawMap.module.css'

interface LessonPopoverProps {
  unit: UnitView
  lesson: LessonView
  onClose: () => void
  onStart: () => void
}

export function LessonPopover({ unit, lesson, onClose, onStart }: LessonPopoverProps) {
  const position = toePosition(lesson.index)
  const session = nextSessionIndex(lesson)
  const ready = session < lesson.meta.playableSessions
  const done = lesson.status === 'done'

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <>
      <button
        type="button"
        className={styles.popoverBackdrop}
        aria-label={t.common.close}
        onClick={onClose}
      />
      <div
        className={styles.popover}
        role="dialog"
        aria-labelledby="judul-pelajaran"
        style={{
          top: `calc(var(--u) * ${position.y + 48})`,
          ['--caret' as string]: `calc(var(--u) * ${position.x - 10})`,
        }}
      >
        <div className={styles.popHead}>
          <span className={styles.popMicro}>
            {t.lessonCard.position(unit.meta.code, lesson.index + 1, unit.meta.lessons.length)}
          </span>
          <IconButton icon="close" label={t.common.close} onClick={onClose} />
        </div>
        <h2 id="judul-pelajaran" className={styles.popTitle}>
          {lesson.meta.title}
        </h2>
        <p className={styles.popBody}>{t.lessonKind[lesson.meta.kind]}</p>
        <div className={styles.chips}>
          {lesson.meta.sessions > 1 && (
            <span className={styles.chip}>
              {t.lessonCard.session(session + 1, lesson.meta.sessions)}
            </span>
          )}
          <span className={styles.chip}>{t.lessonCard.minutes(7)}</span>
        </div>
        {ready ? (
          <Button block variant="stage" onClick={onStart} autoFocus>
            {done ? t.lessonCard.replay : t.lessonCard.start(XP.lesson)}
          </Button>
        ) : (
          <p className={styles.notReady}>{t.lessonCard.notReady}</p>
        )}
      </div>
    </>
  )
}
