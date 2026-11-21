import { useEffect, useRef, useState } from 'react'
import { Button, IconButton } from '@/components/ui'
import type { LessonView, UnitView } from '@/domain/courseView'
import { XP } from '@/domain/goals'
import { readingLetters, romajiUnits } from '@/domain/readingLetters'
import { useReading } from '@/hooks/useReadingAid'
import { reducedMotion } from '@/lib/motion'
import { displayGlossary, kanjiReadings } from '@/services/local/contentService'
import { t } from '@/strings'
import { nextSessionIndex, toePosition } from './mapLayout'
import styles from './PawMap.module.css'

interface LessonPopoverProps {
  unit: UnitView
  lesson: LessonView
  /** Admin bisa memilih sesi mana pun, termasuk di pelajaran yang sudah selesai atau masih terkunci. */
  admin?: boolean
  onClose: () => void
  onStart: (session?: number) => void
}

export function LessonPopover({
  unit,
  lesson,
  admin = false,
  onClose,
  onStart,
}: LessonPopoverProps) {
  const position = toePosition(lesson.index)
  const [session, setSession] = useState(() => nextSessionIndex(lesson))
  const ready = session < lesson.meta.playableSessions
  const done = lesson.status === 'done'

  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    // Ketukan di luar kartu menutupnya, kecuali di jari paw: jari lain langsung membuka pelajarannya dalam satu
    // ketukan, dan jari yang sama menutupnya lewat toggle-nya sendiri.
    const onOutside = (event: MouseEvent) => {
      const target = event.target as Element | null
      if (ref.current?.contains(target) || target?.closest('[data-toe]')) return
      onClose()
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('click', onOutside, true)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onOutside, true)
    }
  }, [onClose])

  // Seluruh kartu sampai tombol Mulai digulir ke layar, di antara kartu unit di atas dan bar tab di bawah
  // (scroll-margin di CSS). Fokus dipindah tanpa gulir supaya tidak melompat sebelum gulir halusnya.
  useEffect(() => {
    const card = ref.current
    if (!card) return
    card.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' })
    card.querySelector<HTMLElement>('[data-start]')?.focus({ preventScroll: true })
  }, [])

  return (
    <div
      ref={ref}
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
        <IconButton
          icon="close"
          label={t.common.close}
          className={styles.popClose}
          onClick={onClose}
        />
      </div>
      <h2 id="judul-pelajaran" className={styles.popTitle}>
        {lesson.meta.title}
      </h2>
      {lesson.meta.examples?.length ? (
        <div className={styles.popBody}>
          <p className={styles.popExampleLabel}>{t.lessonCard.example.replace(/:$/, '')}</p>
          <div className={styles.popExamples} data-examples="">
            {lesson.meta.examples.map((text) => (
              <LessonExample key={text} text={text} />
            ))}
          </div>
        </div>
      ) : (
        <p className={styles.popBody}>{t.lessonKind[lesson.meta.kind]}</p>
      )}
      <div className={styles.chips}>
        {lesson.meta.sessions > 1 && !admin && (
          <span className={styles.chip}>
            {t.lessonCard.session(session + 1, lesson.meta.sessions)}
          </span>
        )}
        <span className={styles.chip}>{t.lessonCard.minutes(7)}</span>
      </div>
      {admin && (
        <div className={styles.sessionPick} role="group" aria-label={t.lessonCard.pickSession}>
          {Array.from({ length: lesson.meta.sessions }, (_, index) => (
            <button
              key={index}
              type="button"
              className={styles.sessionButton}
              aria-pressed={index === session}
              onClick={() => setSession(index)}
            >
              {t.lessonCard.sessionNumber(index + 1)}
            </button>
          ))}
        </div>
      )}
      {ready ? (
        <Button
          block
          className={styles.popStart}
          onClick={() => onStart(admin ? session : undefined)}
          data-start=""
        >
          {done ? t.lessonCard.replay : t.lessonCard.start(XP.lesson)}
        </Button>
      ) : (
        <p className={styles.notReady}>{t.lessonCard.notReady}</p>
      )}
    </div>
  )
}

function LessonExample({ text }: { text: string }) {
  const reading = useReading()
  const words = readingLetters(text, displayGlossary, kanjiReadings)
  const annotation = reading.romaji
    ? words
        .map((word) =>
          romajiUnits(word)
            .map((unit) => unit.romaji ?? unit.text)
            .join(''),
        )
        .join(' ')
    : ''

  return (
    <span className={styles.popExample} data-example="">
      {annotation && (
        <span
          className={styles.popExampleReading}
          lang={reading.romaji ? 'ja-Latn' : 'ja'}
          data-example-reading=""
        >
          {annotation}
        </span>
      )}
      <span className={styles.popExampleWord} lang="ja" data-example-word="">
        {!reading.romaji && reading.furigana
          ? words
              .flatMap((word) => word.units)
              .map((unit, index) =>
                unit.kind === 'kanji' && unit.kana ? (
                  <span key={index} className={styles.popExamplePart} data-example-part="">
                    <span className={styles.popExampleReading} lang="ja" data-example-reading="">
                      {unit.kana}
                    </span>
                    <span data-example-base="">{unit.text}</span>
                  </span>
                ) : (
                  <span key={index}>{unit.text}</span>
                ),
              )
          : text}
      </span>
    </span>
  )
}
