import {
  Fragment,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from 'react'
import { Cat, Icon, Jp, PAW_PAD, type IconName } from '@/components/ui'
import { stageNumber, tahapOf } from '@/domain/city'
import type { LessonKind } from '@/domain/content'
import type { LessonView, StageView, UnitView } from '@/domain/courseView'
import { passedFromHome } from '@/domain/homeCheck'
import { pawOfNode } from '@/domain/pawMap'
import { useAppState } from '@/hooks/useAppState'
import { canSkipTo } from '@/domain/stageSkip'
import { cx } from '@/lib/cx'
import { jelly } from '@/lib/jelly'
import { reducedMotion } from '@/lib/motion'
import { t } from '@/strings'
import { CitySkyline } from './CityBoard'
import { toePosition } from './mapLayout'
import styles from './PawMap.module.css'
import { cssRect, pageZoom, viewportHeight } from '@/lib/zoom'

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
  onLevelExam?: () => void
  /** Lompat ke tahap yang masih terkunci lewat tes berisi materi tahap yang dilewati. */
  onSkipStage: (stage: StageView) => void
}

interface PawMapProps extends MapHandlers {
  stages: StageView[]
  levelExam?: { stageId: number; title: string; status: 'locked' | 'current' | 'done' }
  openLessonId: string | null
  popover: ReactNode
  currentRef: Ref<HTMLButtonElement>
  /** Isi tambahan yang tampil setelah unit tertentu, misalnya kartu paket fokus. */
  slots?: Partial<Record<string, ReactNode>>
}

export function PawMap({
  stages,
  levelExam,
  openLessonId,
  popover,
  currentRef,
  slots,
  ...handlers
}: PawMapProps) {
  const offsets = stages.map((_, index) =>
    stages.slice(0, index).reduce((sum, stage) => sum + stage.units.length, 0),
  )
  const mapRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const units = stages.flatMap((stage) => stage.units.map((unit) => ({ stage, unit })))
  const unitKey = units.map(({ unit }) => unit.meta.id).join()
  const [activeId, setActiveId] = useState<string | undefined>(undefined)
  // Kartu hanya bergerak masuk kalau berganti karena peta digulir, tidak saat peta baru dibuka.
  const [animate, setAnimate] = useState(false)
  const [jump, setJump] = useState<'up' | 'down' | null>(null)
  const [settled, setSettled] = useState(false)

  // Kartu unit di atas mengikuti unit yang sedang lewat di bawahnya, dan tombol panah muncul kalau
  // pelajaran yang sedang berjalan keluar dari layar. Diukur sebelum peta digambar supaya tidak berkedip.
  useLayoutEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const map = mapRef.current
      const bar = barRef.current
      const wrap = bar?.parentElement?.parentElement
      if (!map || !bar || !wrap) return
      const zoom = pageZoom()
      // Diukur dari pembungkusnya yang diam, bukan dari kartunya: kartu bergeser selama animasi masuk, dan hasil
      // ukur yang ikut bergeser membuat kartu berkedip di batas pergantian.
      const top = cssRect(wrap, zoom).top
      const line = top + bar.offsetTop + BAR_HEIGHT + 12
      // Unit pertama tiap tahap dimulai dari judul tahapnya. Judul paling atas tetap tampil sendiri sampai
      // mulai tertutup bar atas, baru kartunya turun menggantikannya.
      let active: string | undefined
      for (const block of map.querySelectorAll<HTMLElement>('[data-unit]')) {
        const start = (block.dataset.first && block.closest('section')) || block
        if (cssRect(start, zoom).top > (active ? line : top - FIRST_CUT)) break
        active = block.dataset.unit
      }
      setActiveId(active)
      const currentEl = map.querySelector('[data-current]')
      const current = currentEl && cssRect(currentEl, zoom)
      setJump(
        !current
          ? null
          : current.bottom < line
            ? 'up'
            : current.top > viewportHeight(zoom) - JUMP_MARGIN
              ? 'down'
              : null,
      )
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    // Guliran otomatis ke pelajaran yang sedang berjalan saat peta dibuka bukan guliran pengguna.
    const openedAt = performance.now()
    const onScroll = () => {
      if (performance.now() - openedAt > SETTLE_MS) setAnimate(true)
      schedule()
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', schedule)
    // Tombol panah baru dinilai setelah guliran pembuka selesai, supaya tidak berkedip sekejap.
    const settle = window.setTimeout(() => {
      setSettled(true)
      update()
    }, SETTLE_MS)
    return () => {
      window.clearTimeout(settle)
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', schedule)
    }
  }, [unitKey])

  // Di atas unit pertama kartu belum tampil, karena judul tahap di bawahnya sudah memberi tahu tempatnya.
  const active = units.find(({ unit }) => unit.meta.id === activeId)
  const shown = active ?? units[0]
  // Hanya satu tujuan "sedang berjalan" di seluruh peta: unit pertama yang punya jari atau bantalan berjalan. Admin
  // membuka semua Paw sehingga tiap Paw punya jari berjalan; tanpa ini ref dan [data-current] jatuh ke Paw terakhir
  // dan peta tergulir ke dasar.
  const targetUnit = units.find(({ unit }) => unitTarget(unit))?.unit.meta.id

  return (
    <div ref={mapRef} className={styles.map}>
      {shown && (
        <UnitBar
          barRef={barRef}
          stage={shown.stage}
          unit={shown.unit}
          hidden={!active}
          animate={animate}
          onGuide={handlers.onGuide}
        />
      )}
      {stages.map((stage, stageIndex) => (
        <section key={stage.meta.id} className={styles.stage} data-tahap={tahapOf(stage.meta)}>
          <StageHeading stage={stage} onSkip={handlers.onSkipStage} />
          {stage.units.map((unit, unitIndex) => {
            const step = (offsets[stageIndex] ?? 0) + unitIndex + 1
            return (
              <Fragment key={unit.meta.id}>
                <UnitBlock
                  unit={unit}
                  first={unitIndex === 0}
                  side={step % 2 === 0 ? 'right' : 'left'}
                  openLessonId={openLessonId}
                  popover={popover}
                  currentRef={currentRef}
                  target={unit.meta.id === targetUnit}
                  tourFallback={!targetUnit && stageIndex === 0 && unitIndex === 0}
                  {...handlers}
                />
                {slots?.[unit.meta.id] && <div className={styles.slot}>{slots[unit.meta.id]}</div>}
              </Fragment>
            )
          })}
          {stage.exam &&
            (levelExam?.stageId === stage.meta.id ? (
              <div className={styles.examPair}>
                <div className={styles.exam}>
                  <button
                    type="button"
                    className={cx(
                      styles.examNode,
                      stage.exam.status === 'done' && styles.examDone,
                      stage.exam.status === 'current' && styles.examCurrent,
                    )}
                    aria-label={t.home.examLabel(
                      stage.exam.title,
                      t.home.status[stage.exam.status],
                    )}
                    onClick={() => handlers.onExam(stage)}
                  >
                    <Icon name="trophy" size={34} strokeWidth={2.2} />
                  </button>
                  <span>{stage.exam.title}</span>
                </div>
                <div className={styles.exam}>
                  <button
                    type="button"
                    className={cx(
                      styles.examNode,
                      levelExam.status !== 'locked' && styles.examDone,
                      levelExam.status !== 'locked' && styles.levelExamNode,
                    )}
                    aria-label={t.home.examLabel(levelExam.title, t.home.status[levelExam.status])}
                    onClick={() => handlers.onLevelExam?.()}
                  >
                    <Icon name="trophy" size={34} strokeWidth={2.2} />
                  </button>
                  <span className={styles.levelExamLabel}>{levelExam.title}</span>
                </div>
              </div>
            ) : (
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
            ))}
        </section>
      ))}
      {settled && jump && (
        <div className={styles.jumpWrap}>
          <button
            type="button"
            className={styles.jump}
            data-dir={jump}
            aria-label={t.home.jumpToCurrent}
            onClick={() =>
              mapRef.current
                ?.querySelector('[data-current]')
                ?.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' })
            }
          >
            <Icon name="chevronRight" size={26} strokeWidth={2.6} />
          </button>
        </div>
      )}
    </div>
  )
}

/** Jarak dari bawah layar (bar tab) yang dianggap sudah keluar dari pandangan. */
const JUMP_MARGIN = 96
/**
 * Tinggi kartu unit berjudul satu baris (`min-height` di CSS). Garis pergantian kartu memakai angka tetap: kalau ikut
 * tinggi kartu yang berubah karena judul dua baris, dua unit bisa bergantian terus di batasnya.
 */
const BAR_HEIGHT = 68
/** Judul tahap pertama harus tertutup bar atas sebanyak ini sebelum kartu unit turun menggantikannya. */
const FIRST_CUT = 12
/** Guliran dalam selang ini setelah peta dibuka berasal dari peta sendiri. */
const SETTLE_MS = 400

function UnitBar({
  barRef,
  stage,
  unit,
  hidden,
  animate,
  onGuide,
}: {
  barRef: Ref<HTMLDivElement>
  stage: StageView
  unit: UnitView
  hidden: boolean
  animate: boolean
  onGuide: (unit: UnitView) => void
}) {
  const locked = unit.status === 'locked'
  return (
    <div
      className={styles.barWrap}
      data-hidden={hidden || undefined}
      data-animate={animate || undefined}
      aria-hidden={hidden}
    >
      <div className={styles.barInner}>
        <div ref={barRef} className={styles.unitBar} data-tahap={tahapOf(stage.meta)}>
          <span key={unit.meta.id} className={styles.barText}>
            <span className={styles.barKicker}>
              {t.home.unitBarKicker(
                stageNumber(stage.meta),
                unit.meta.code,
                pawOfNode(unit.meta.id) !== null,
              )}
              {unit.status === 'completed' && (
                <Icon name="crown" size={16} label={t.home.unitPassed} />
              )}
            </span>
            <span className={styles.barTitle} data-long={unit.meta.title.length > 25 || undefined}>
              {unit.meta.title}
            </span>
            <span className={styles.barGoal}>{unit.meta.goal}</span>
          </span>
          <button
            type="button"
            className={styles.barGuide}
            aria-label={t.home.unitBarGuide(unit.meta.code)}
            onClick={() => onGuide(unit)}
          >
            <Icon name={locked ? 'lock' : 'book'} size={22} />
          </button>
        </div>
      </div>
    </div>
  )
}

function StageHeading({ stage, onSkip }: { stage: StageView; onSkip: (stage: StageView) => void }) {
  return (
    <div className={styles.stageHeading} data-stage-heading>
      <span className={styles.stageScene}>
        <CitySkyline city={stage.city} />
        <span className={styles.stageLabel}>{t.home.stageBanner(stageNumber(stage.meta))}</span>
        <span className={styles.stageTitle} data-long={stage.meta.title.length > 22 || undefined}>
          {stage.meta.title}
        </span>
      </span>
      {canSkipTo(stage) && (
        <button
          type="button"
          className={styles.skipStage}
          aria-label={t.skipStage.buttonLabel(stageNumber(stage.meta))}
          onClick={() => onSkip(stage)}
        >
          {t.skipStage.button}
          <Icon name="chevronRight" size={16} strokeWidth={2.6} />
        </button>
      )}
    </div>
  )
}

interface UnitBlockProps extends MapHandlers {
  /** Unit pertama di tahapnya: dimulai dari judul tahap. */
  first: boolean
  unit: UnitView
  side: 'left' | 'right'
  openLessonId: string | null
  popover: ReactNode
  currentRef: Ref<HTMLButtonElement>
  /** Unit ini memuat satu-satunya jari atau bantalan berjalan di peta. */
  target: boolean
  /** Cadangan sorotan tur bila semua Paw di kota ini sudah selesai. */
  tourFallback?: boolean
}

/** Jari berjalan pertama unit, atau bantalannya kalau semua jari selesai. */
function unitTarget(unit: UnitView) {
  const current = unit.lessons.find((lesson) => lesson.status === 'current')
  return current ?? (unit.test.status === 'current' && unit.status !== 'completed' ? 'pad' : null)
}

function UnitBlock({
  unit,
  first,
  side,
  openLessonId,
  popover,
  currentRef,
  target,
  tourFallback = false,
  onToe,
  onPad,
  onGuide,
}: UnitBlockProps) {
  const { meta } = unit
  const { progress } = useAppState()
  const done = unit.status === 'completed'
  const paw = pawOfNode(meta.id)
  const fromHome = unit.test.status === 'done' && paw !== null && passedFromHome(progress, paw)
  const locked = unit.status === 'locked'
  const current = target ? unit.lessons.find((lesson) => lesson.status === 'current') : undefined
  const openHere = unit.lessons.some((lesson) => lesson.meta.id === openLessonId)
  const padCurrent = target && unit.test.status === 'current' && !done && !current
  const padTitle =
    pawOfNode(meta.id) && unit.status === 'completed' ? meta.test.title : t.home.padTitle

  return (
    <div className={styles.unitBlock} data-unit={meta.id} data-first={first || undefined}>
      <button
        type="button"
        className={cx(styles.divider, done && styles.dividerDone, locked && styles.dividerLocked)}
        aria-label={t.home.guide(meta.code)}
        onClick={() => onGuide(unit)}
      >
        <span className={styles.dividerText}>{meta.title}</span>
      </button>

      <section
        className={cx(styles.paw, side === 'left' ? styles.left : styles.right)}
        aria-label={`${meta.code}: ${meta.title}`}
        style={openHere ? { zIndex: 3 } : undefined}
      >
        {unit.lessons.map((lesson) => {
          const isCurrent = lesson === current
          const isOpen = lesson.meta.id === openLessonId
          const isTourTarget = isCurrent || (tourFallback && lesson.index === 0)
          return (
            <button
              key={lesson.meta.id}
              ref={isCurrent ? currentRef : undefined}
              data-current={isCurrent || undefined}
              data-tour={isTourTarget ? 'map' : undefined}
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
              data-toe=""
              onClick={(event) => {
                jelly(event.currentTarget)
                onToe(unit, lesson)
              }}
              onAnimationEnd={(event) => {
                if (event.animationName.includes('jelly'))
                  event.currentTarget.removeAttribute('data-jelly')
              }}
            >
              {lesson.status === 'done' ? (
                <Icon name="check" size={26} strokeWidth={3.1} />
              ) : (
                <LessonIcon lesson={lesson} />
              )}
              {lesson.meta.sessions > 1 &&
                lesson.status !== 'done' &&
                (lesson.meta.sessions <= 4 ? (
                  <span className={styles.sessionDots} aria-hidden="true">
                    {Array.from({ length: lesson.meta.sessions }, (_, index) => (
                      <span
                        key={index}
                        className={cx(index < lesson.sessionsDone && styles.dotOn)}
                      />
                    ))}
                  </span>
                ) : (
                  <span className={styles.sessionBar} aria-hidden="true">
                    <i
                      style={{
                        width: `${Math.min(100, Math.round((lesson.sessionsDone / lesson.meta.sessions) * 100))}%`,
                      }}
                    />
                  </span>
                ))}
            </button>
          )
        })}

        {current && !openHere && (
          <span
            className={styles.tip}
            data-toe-index={current.index}
            style={
              {
                '--tip-x': `calc(var(--u) * ${toePosition(current.index).x})`,
                '--tip-y': `calc(var(--u) * ${toePosition(current.index).y - 44})`,
              } as CSSProperties
            }
            aria-hidden="true"
          >
            {t.home.pawTopic(
              pawOfNode(unit.meta.id) ? Number(unit.meta.code) : current.index + 1,
              current.meta.title,
            )}
          </span>
        )}

        <button
          ref={padCurrent ? currentRef : undefined}
          type="button"
          className={cx(
            styles.pad,
            unit.test.status === 'done' && styles.padDone,
            unit.test.status === 'locked' && styles.padLocked,
            padCurrent && !openHere && styles.padCurrent,
          )}
          aria-label={t.home.padLabel(
            meta.code,
            fromHome ? t.home.padFromHome : t.home.status[unit.test.status],
          )}
          data-current={padCurrent || undefined}
          data-tour={padCurrent ? 'map' : undefined}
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
              <span className={cx(styles.padName, fromHome && styles.padNameLong)}>
                {fromHome ? t.home.padFromHome : t.home.padPassed}
              </span>
            </>
          ) : unit.test.status === 'current' ? (
            <>
              <Icon name="review" size={26} strokeWidth={2.4} />
              <span className={styles.padName}>{padTitle}</span>
            </>
          ) : (
            <>
              <Icon name="lock" size={24} />
              <span className={styles.padName}>{padTitle}</span>
            </>
          )}
        </button>

        {unit.status === 'current' && (
          <div className={styles.mapCat}>
            <Cat size="100%" label={t.home.catOnMap} />
          </div>
        )}

        {openHere && popover}
      </section>
    </div>
  )
}
