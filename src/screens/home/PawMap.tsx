import { Fragment, type ReactNode, type Ref } from 'react'
import { Cat, Icon, Jp, PAW_PAD, type IconName } from '@/components/ui'
import type { CatStage } from '@/domain/catGrowth'
import type { LessonKind } from '@/domain/content'
import type { LessonView, StageView, UnitView } from '@/domain/courseView'
import { canSkipTo } from '@/domain/stageSkip'
import { cx } from '@/lib/cx'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import { toePosition } from './mapLayout'
import styles from './PawMap.module.css'

const KIND_ICON: Record<Exclude<LessonKind, 'huruf'>, IconName> = {
  kata: 'cards',
  pola: 'blocks',
  dengar: 'headphones',
  cerita: 'chat',
  campur: 'shuffle',
}

function LessonIcon({ lesson }: { lesson: LessonView }) {
  if (lesson.meta.kind === 'huruf' && lesson.meta.glyph) return <Jp>{lesson.meta.glyph}</Jp>
  const icon = lesson.meta.kind === 'huruf' ? 'cards' : KIND_ICON[lesson.meta.kind]
  return <Icon name={icon} size={26} strokeWidth={2.2} />
}

interface MapHandlers {
  onToe: (unit: UnitView, lesson: LessonView) => void
  onPad: (unit: UnitView) => void
  onGuide: (unit: UnitView) => void
  onExam: (stage: StageView) => void
  /** Lompat ke tahap yang masih terkunci lewat tes berisi materi tahap yang dilewati. */
  onSkipStage: (stage: StageView) => void
}

interface PawMapProps extends MapHandlers {
  stages: StageView[]
  catStage: CatStage
  openLessonId: string | null
  popover: ReactNode
  currentRef: Ref<HTMLButtonElement>
  /** Isi tambahan yang tampil setelah unit tertentu, misalnya kartu paket fokus. */
  slots?: Partial<Record<string, ReactNode>>
}

export function PawMap({
  stages,
  catStage,
  openLessonId,
  popover,
  currentRef,
  slots,
  ...handlers
}: PawMapProps) {
  const offsets = stages.map((_, index) =>
    stages.slice(0, index).reduce((sum, stage) => sum + stage.units.length, 0),
  )
  return (
    <div className={styles.map}>
      {stages.map((stage, stageIndex) => (
        <section key={stage.meta.id} className={styles.stage} data-tahap={stage.meta.id}>
          <StageBanner stage={stage} onSkip={handlers.onSkipStage} />
          {stage.units.map((unit, unitIndex) => {
            const step = (offsets[stageIndex] ?? 0) + unitIndex + 1
            return (
              <Fragment key={unit.meta.id}>
                <UnitBlock
                  unit={unit}
                  side={step % 2 === 0 ? 'right' : 'left'}
                  catStage={catStage}
                  openLessonId={openLessonId}
                  popover={popover}
                  currentRef={currentRef}
                  {...handlers}
                />
                {slots?.[unit.meta.id] && <div className={styles.slot}>{slots[unit.meta.id]}</div>}
              </Fragment>
            )
          })}
          {stage.exam && (
            <div className={styles.exam}>
              <button
                type="button"
                className={cx(
                  styles.examNode,
                  stage.exam.status === 'done' && styles.examDone,
                  stage.exam.status === 'current' && styles.examCurrent,
                )}
                aria-label={t.home.examLabel(stage.exam.title, t.home.status[stage.exam.status])}
                onClick={() => handlers.onExam(stage)}
              >
                <Icon name="trophy" size={34} strokeWidth={2.2} />
              </button>
              <span>{stage.exam.title}</span>
            </div>
          )}
        </section>
      ))}
    </div>
  )
}

function StageBanner({ stage, onSkip }: { stage: StageView; onSkip: (stage: StageView) => void }) {
  if (!stage.meta.available) {
    return (
      <div className={cx(styles.stageBanner, styles.stageLocked)}>
        <span className={styles.stageText}>
          <span className={styles.stageSub}>
            {t.home.stageBannerLocked(
              stage.meta.id,
              course.stages.length,
              stage.meta.unitCount ?? 0,
            )}
          </span>
          <span className={styles.stageTitle}>{stage.meta.title}</span>
          {stage.meta.summary && <span className={styles.stageSummary}>{stage.meta.summary}</span>}
        </span>
        {stage.meta.plannedUnits && stage.meta.plannedUnits.length > 0 && (
          <details className={styles.planned}>
            <summary className={styles.plannedToggle}>
              {t.home.plannedUnits(stage.meta.plannedUnits.length)}
              <Icon name="chevronRight" size={18} className={styles.plannedChevron} />
            </summary>
            <ol className={styles.plannedList}>
              {stage.meta.plannedUnits.map((unit) => (
                <li key={unit.code} className={styles.plannedItem}>
                  <span className={styles.plannedCode}>{unit.code}</span>
                  {unit.title}
                </li>
              ))}
            </ol>
          </details>
        )}
        <span className={styles.soonChip}>
          <Icon name="lock" size={16} />
          {t.home.comingSoon}
        </span>
      </div>
    )
  }
  return (
    <div className={styles.stageBanner}>
      <span className={styles.stageText}>
        <span className={styles.stageSub}>
          {t.home.stageBanner(
            stage.meta.id,
            course.stages.length,
            stage.unitsDone,
            stage.units.length,
          )}
        </span>
        <span className={styles.stageTitle}>{stage.meta.title}</span>
        {canSkipTo(stage) && (
          <button type="button" className={styles.skipStage} onClick={() => onSkip(stage)}>
            {t.skipStage.button(stage.meta.id)}
            <Icon name="chevronRight" size={16} strokeWidth={2.6} />
          </button>
        )}
      </span>
    </div>
  )
}

interface UnitBlockProps extends MapHandlers {
  unit: UnitView
  side: 'left' | 'right'
  catStage: CatStage
  openLessonId: string | null
  popover: ReactNode
  currentRef: Ref<HTMLButtonElement>
}

function UnitBlock({
  unit,
  side,
  catStage,
  openLessonId,
  popover,
  currentRef,
  onToe,
  onPad,
  onGuide,
}: UnitBlockProps) {
  const { meta } = unit
  const done = unit.status === 'completed'
  const locked = unit.status === 'locked'
  const sub = done
    ? t.home.unitSub(meta.code, meta.lessons.length, meta.lessons.length)
    : locked
      ? t.home.unitLockedSub(meta.code)
      : t.home.unitSub(meta.code, unit.lessonsDone, meta.lessons.length)
  const current = unit.lessons.find((lesson) => lesson.status === 'current')
  const openHere = unit.lessons.some((lesson) => lesson.meta.id === openLessonId)

  return (
    <div className={styles.unitBlock}>
      <div className={cx(styles.banner, done && styles.bannerDone, locked && styles.bannerLocked)}>
        <span className={styles.bannerNum}>{meta.code}</span>
        <span className={styles.bannerText}>
          <span className={styles.bannerSub}>{sub}</span>
          <span className={styles.bannerTitle}>{meta.title}</span>
        </span>
        {done ? (
          <span className={styles.bannerEnd}>
            <Icon name="crown" size={20} />
            {t.home.unitPassed}
          </span>
        ) : (
          <button
            type="button"
            className={styles.bannerEnd}
            aria-label={t.home.guide(meta.code)}
            onClick={() => onGuide(unit)}
          >
            <Icon name={locked ? 'lock' : 'book'} size={22} />
          </button>
        )}
      </div>

      <section
        className={cx(styles.paw, side === 'left' ? styles.left : styles.right)}
        aria-label={`${meta.code} · ${meta.title}`}
        style={openHere ? { zIndex: 3 } : undefined}
      >
        {unit.lessons.map((lesson) => {
          const isCurrent = lesson.status === 'current'
          const isOpen = lesson.meta.id === openLessonId
          return (
            <button
              key={lesson.meta.id}
              ref={isCurrent ? currentRef : undefined}
              type="button"
              className={cx(
                styles.toe,
                styles[`j${lesson.index + 1}` as 'j1'],
                lesson.status === 'done' && styles.toeDone,
                lesson.status === 'locked' && styles.toeLocked,
                isCurrent && !isOpen && styles.toeCurrent,
                isOpen && styles.toeOpen,
              )}
              aria-label={t.home.lessonLabel(
                lesson.index + 1,
                lesson.meta.title,
                t.home.status[lesson.status],
              )}
              aria-expanded={isOpen || undefined}
              onClick={() => onToe(unit, lesson)}
            >
              {lesson.status !== 'done' && <LessonIcon lesson={lesson} />}
              {lesson.meta.sessions > 1 && lesson.status !== 'done' && (
                <span className={styles.sessionDots} aria-hidden="true">
                  {Array.from({ length: lesson.meta.sessions }, (_, index) => (
                    <span key={index} className={cx(index < lesson.sessionsDone && styles.dotOn)} />
                  ))}
                </span>
              )}
            </button>
          )
        })}

        {current && !openHere && (
          <span
            className={styles.tip}
            style={{
              left: `calc(var(--u) * ${toePosition(current.index).x})`,
              top: `calc(var(--u) * ${toePosition(current.index).y - 44})`,
            }}
            aria-hidden="true"
          >
            {current.sessionsDone > 0 || unit.lessonsDone > 0
              ? t.home.tipContinue
              : t.home.tipStart}
          </span>
        )}

        <button
          type="button"
          className={cx(
            styles.pad,
            unit.test.status === 'done' && styles.padDone,
            unit.test.status === 'locked' && styles.padLocked,
          )}
          aria-label={t.home.padLabel(meta.code, t.home.status[unit.test.status])}
          onClick={() => onPad(unit)}
        >
          <svg
            className={styles.padShape}
            viewBox="12.5 30 39 27.8"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d={PAW_PAD} />
          </svg>
          {unit.test.status === 'done' ? (
            <>
              <Icon name="crown" size={26} />
              <span className={styles.padName}>{t.home.padPassed}</span>
            </>
          ) : unit.test.status === 'current' ? (
            <>
              <Icon name="review" size={26} strokeWidth={2.4} />
              <span className={styles.padName}>{t.home.padTitle}</span>
              <span className={styles.padSub}>{t.home.padReady}</span>
            </>
          ) : (
            <>
              <Icon name="lock" size={24} />
              <span className={styles.padName}>{t.home.padTitle}</span>
              <span className={styles.padSub}>{t.home.padLocked}</span>
            </>
          )}
        </button>

        {unit.status === 'current' && (
          <div className={styles.mapCat}>
            <Cat stage={catStage} size="100%" label={t.home.catOnMap} />
          </div>
        )}

        {openHere && popover}
      </section>
    </div>
  )
}
