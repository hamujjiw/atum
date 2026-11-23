import { Button, Icon, ProgressBar } from '@/components/ui'
import { findUnit } from '@/domain/courseView'
import { focusFor, focusUnlocked } from '@/domain/focus'
import { inPawMapCity, mapPaws } from '@/domain/pawMap'
import { useAppState } from '@/hooks/useAppState'
import { course } from '@/services/local/contentService'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import styles from './Home.module.css'

export function FocusCard({ onStart }: { onStart: (lessonId: string) => void }) {
  const { user, progress } = useAppState()
  const reason = user?.onboarding?.reason
  const focus = focusFor(course, reason)
  if (!focus || !reason) return null

  const unlocked = focusUnlocked(course, progress, focus)
  const done = (id: string) => progress.lessons[id]?.sessionsDone ?? 0
  const total = focus.lessons.reduce((sum, lesson) => sum + lesson.sessions, 0)
  const finished = focus.lessons.reduce(
    (sum, lesson) => sum + Math.min(lesson.sessions, done(lesson.id)),
    0,
  )
  const next = focus.lessons.find((lesson) => done(lesson.id) < lesson.sessions)
  const lastPaw = mapPaws.at(-1)!
  const requires = inPawMapCity(course, focus.requires)
    ? { code: String(mapPaws.length), title: lastPaw.title?.[localeService.locale] ?? '' }
    : findUnit(course, focus.requires)

  return (
    <section className={styles.focusCard} aria-labelledby="fokus-judul">
      <span className={styles.focusChip}>
        <Icon name="star" size={14} strokeWidth={2.6} />
        {t.focus.chip(t.focus.reasons[reason])}
      </span>
      <h2 id="fokus-judul" className={styles.focusTitle}>
        {focus.title}
      </h2>
      <p className={styles.small}>{focus.goal}</p>
      <ProgressBar value={finished / total} label={t.focus.progress(finished, total)} />
      {!unlocked ? (
        <span className={styles.focusLocked}>
          <Icon name="lock" size={16} />
          {t.focus.locked(requires?.code ?? '', requires?.title ?? '')}
        </span>
      ) : next ? (
        <Button block variant="secondary" onClick={() => onStart(next.id)}>
          {finished > 0 ? t.focus.continue : t.focus.start}
        </Button>
      ) : (
        <span className={styles.focusLocked}>
          <Icon name="check" size={16} strokeWidth={3} />
          {t.focus.done}
        </span>
      )}
    </section>
  )
}
