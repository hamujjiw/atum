import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { IconButton, Jp, Skeleton } from '@/components/ui'
import { withoutJumps, type TouchSample } from '@/domain/strokeJump'
import { classifyStroke, type Point } from '@/domain/strokeMatch'
import type { TraceQuestion } from '@/domain/content'
import { useLetterData } from '@/hooks/useMemory'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { t } from '@/strings'
import styles from './Exercises.module.css'

const SAMPLES = 24
const HINT_AFTER_MISSES = 2
const MISTAKE_LIMIT = 2
const FAILED_STROKE_MS = 650
const SHAKE_MS = 250
const DONE_MS = 300

/** Titik-titik di sepanjang jalur contoh, dari awal ke akhir. */
function sampleOf(path: SVGPathElement) {
  const total = path.getTotalLength()
  const samples = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const point = path.getPointAtLength((total * i) / SAMPLES)
    return { x: point.x, y: point.y }
  })
  return { samples, total }
}

const KANJI = /[一-鿿]/

interface TracerProps {
  kana: string
  paths: string[]
  viewBox: string
  guided: boolean
  /**
   * Kanji dari ingatan: titik awal goresan berikutnya selalu tampil dan garis putus-putus muncul setelah sekali
   * meleset. Bentuk goresannya tetap diingat sendiri, jadi jawaban tanpa meleset tetap sah sebagai produksi mandiri.
   */
  startHint: boolean
  /** Nomor putaran contoh yang sedang digambar sendiri; 0 berarti tidak ada. */
  demo: number
  onDemoEnd: () => void
  onDone: (hadMistake: boolean, orderSlip: boolean) => void
}

function Tracer({ kana, paths, viewBox, guided, startHint, demo, onDemoEnd, onDone }: TracerProps) {
  const svg = useRef<SVGSVGElement>(null)
  const refs = useRef<(SVGPathElement | null)[]>([])
  const [done, setDone] = useState(0)
  const [drawn, setDrawn] = useState<Point[] | null>(null)
  const [failedStroke, setFailedStroke] = useState<Point[] | null>(null)
  const stroke = useRef<TouchSample[] | null>(null)
  const doneTimer = useRef<number | undefined>(undefined)
  const shakeTimer = useRef<number | undefined>(undefined)
  const failedTimer = useRef<number | undefined>(undefined)
  const [misses, setMisses] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [wrongOrder, setWrongOrder] = useState(false)
  const [orderSlip, setOrderSlip] = useState(false)
  const [shake, setShake] = useState(false)
  const [start, setStart] = useState<Point | null>(null)
  const finished = done >= paths.length
  const hintAfter = startHint ? 1 : HINT_AFTER_MISSES
  const showGuide = !finished && !demo && (guided || wrongOrder || misses >= hintAfter)
  const showStart = !finished && (showGuide || startHint)

  useEffect(() => {
    return () => {
      window.clearTimeout(doneTimer.current)
      window.clearTimeout(shakeTimer.current)
      window.clearTimeout(failedTimer.current)
    }
  }, [])

  // touch-action saja tidak cukup di browser bawaan aplikasi lain: aplikasinya tetap mengambil gerak jari untuk
  // menciutkan bilah atau menutup halaman. Listener React bersifat pasif, jadi dipasang langsung.
  useEffect(() => {
    const element = svg.current
    if (!element) return
    const hold = (event: TouchEvent) => {
      if (event.cancelable) event.preventDefault()
    }
    element.addEventListener('touchstart', hold, { passive: false })
    element.addEventListener('touchmove', hold, { passive: false })
    return () => {
      element.removeEventListener('touchstart', hold)
      element.removeEventListener('touchmove', hold)
    }
  }, [])

  useLayoutEffect(() => {
    const path = refs.current[done]
    if (!path) return
    const point = path.getPointAtLength(0)
    setStart({ x: point.x, y: point.y })
  }, [done])

  const toSvg = (event: PointerEvent<SVGSVGElement>): TouchSample => {
    const time = event.timeStamp
    const element = svg.current
    const matrix = element?.getScreenCTM()
    if (!element || !matrix) return { x: 0, y: 0, time }
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
    return { x: point.x, y: point.y, time }
  }

  const onDown = (event: PointerEvent<SVGSVGElement>) => {
    if (finished) return
    if (demo) onDemoEnd()
    event.currentTarget.setPointerCapture(event.pointerId)
    window.clearTimeout(failedTimer.current)
    setFailedStroke(null)
    stroke.current = [toSvg(event)]
    setDrawn(stroke.current)
  }

  const onMove = (event: PointerEvent<SVGSVGElement>) => {
    if (!stroke.current) return
    stroke.current = [...stroke.current, toSvg(event)]
    setDrawn(withoutJumps(stroke.current))
  }

  const onUp = () => {
    const path = refs.current[done]
    const raw = stroke.current
    stroke.current = null
    if (!raw || !path) return
    const points = withoutJumps(raw)
    setDrawn(null)
    const strokes = refs.current.map((element) =>
      element ? sampleOf(element) : { samples: [], total: 0 },
    )
    // Goresan aslinya tetap dinilai lebih dulu, jadi perbaikan lompatan tidak pernah menolak goresan yang benar.
    const result =
      classifyStroke(strokes, done, raw) === 'match'
        ? 'match'
        : classifyStroke(strokes, done, points)
    if (result === 'match') {
      const next = done + 1
      window.clearTimeout(failedTimer.current)
      setFailedStroke(null)
      setDone(next)
      setMisses(0)
      setWrongOrder(false)
      if (next >= paths.length) {
        window.clearTimeout(doneTimer.current)
        doneTimer.current = window.setTimeout(
          () => onDone(guided ? mistakes > MISTAKE_LIMIT : mistakes > 0, orderSlip),
          DONE_MS,
        )
      }
      return
    }
    // Urutan keliru tidak membuat jawaban salah, tapi goresannya tidak diterima: urutan yang benar langsung ditunjukkan.
    if (result === 'order') {
      setWrongOrder(true)
      setOrderSlip(true)
    } else {
      setMisses(misses + 1)
      setMistakes(mistakes + 1)
    }
    window.clearTimeout(failedTimer.current)
    setFailedStroke(points)
    failedTimer.current = window.setTimeout(() => setFailedStroke(null), FAILED_STROKE_MS)
    setShake(true)
    window.clearTimeout(shakeTimer.current)
    shakeTimer.current = window.setTimeout(() => setShake(false), SHAKE_MS)
  }

  return (
    <div className={styles.traceWrap}>
      <svg
        ref={svg}
        viewBox={viewBox}
        className={cx(styles.traceCanvas, shake && styles.traceShake)}
        role="img"
        aria-label={t.questions.traceArea(kana)}
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => {
          stroke.current = null
          setDrawn(null)
        }}
      >
        <path d="M54.5 4V105M4 54.5H105" className={styles.traceGrid} />
        {paths.map((d, index) => (
          <path
            key={index}
            ref={(element) => {
              refs.current[index] = element
            }}
            d={d}
            visibility={!guided && index >= done ? 'hidden' : undefined}
            className={cx(styles.traceBase, index < done && styles.traceDone)}
          />
        ))}
        {showGuide && paths[done] && <path d={paths[done]} className={styles.traceGuide} />}
        {showStart && start && (
          <circle cx={start.x} cy={start.y} r={5} className={styles.traceStart} />
        )}
        {demo > 0 && (
          <g key={demo} data-demo="">
            {paths.map((d, index) => (
              <path
                key={index}
                d={d}
                pathLength={1}
                className={styles.traceDemo}
                style={{ '--stroke': index } as CSSProperties}
                onAnimationEnd={index === paths.length - 1 ? onDemoEnd : undefined}
              />
            ))}
          </g>
        )}
        {failedStroke && failedStroke.length > 1 && (
          <polyline
            points={failedStroke.map((point) => `${point.x},${point.y}`).join(' ')}
            className={styles.traceFailed}
          />
        )}
        {drawn && drawn.length > 1 && (
          <polyline
            points={drawn.map((point) => `${point.x},${point.y}`).join(' ')}
            className={styles.traceInk}
          />
        )}
      </svg>
      <p className={styles.traceStatus} aria-live="polite">
        {finished
          ? t.questions.traceDone
          : demo
            ? t.questions.traceWatch
            : wrongOrder
              ? t.questions.traceWrongOrder
              : misses >= hintAfter && !guided
                ? t.questions.traceHint
                : t.questions.traceStroke(done + 1, paths.length)}
      </p>
    </div>
  )
}

interface TraceExerciseProps {
  question: TraceQuestion
  onDone: (hadMistake: boolean, orderSlip: boolean) => void
  /** Urutan goresan di atas kanvas saat menulis dengan panduan; menggantikan huruf contoh. */
  example?: ReactNode
}

export function TraceExercise({ question, onDone, example }: TraceExerciseProps) {
  const kanji = KANJI.test(question.kana)
  const data = useLetterData(kanji ? 'kanji' : 'kana')
  const paths = data?.strokes[question.kana]
  const Header = kanji ? 'div' : Fragment
  const [demo, setDemo] = useState(() => (question.guided && !reducedMotion() ? 1 : 0))
  const round = useRef(1)

  return (
    <>
      <Header {...(kanji ? { className: styles.headText } : {})}>
        <h1 className={styles.title}>{question.guided ? t.questions.L08 : t.questions.L08Free}</h1>
        <div className={cx(styles.traceHead, !question.guided && kanji && styles.headText)}>
          {!kanji && question.guided && example ? (
            example
          ) : !kanji && paths ? (
            // Bentuk huruf digambar dari goresan yang sama dengan area menulis, karena huruf cetak seperti さ dan き
            // menyambung goresan yang di tulisan tangan terpisah.
            <span lang="ja" className={styles.traceKanaStrokes}>
              <svg viewBox={data?.viewBox ?? '0 0 109 109'} aria-hidden="true">
                {paths.map((d, index) => (
                  <path key={index} d={d} />
                ))}
              </svg>
              <span className="sr-only">{question.kana}</span>
            </span>
          ) : (
            ((question.guided && !example) || !kanji) && (
              <Jp glyph className={styles.traceKana}>
                {question.kana}
              </Jp>
            )
          )}
          {question.label && <span className={styles.traceLabel}>{question.label}</span>}
          {question.guided && !reducedMotion() && (
            <IconButton
              icon="eye"
              label={t.questions.traceShow}
              onClick={() => setDemo((round.current += 1))}
            />
          )}
        </div>
        {kanji && question.guided && example}
        {!(question.guided && example && kanji) && (
          <p className={styles.traceHelp}>
            {kanji
              ? t.questions.traceOrder
              : question.guided
                ? t.questions.traceGuided
                : t.questions.traceFree}
            {t.questions.traceHandwrittenNotes[question.kana] && (
              <>
                <br />
                {t.questions.traceHandwrittenNotes[question.kana]!.split(/([りいさきふそ])/).map(
                  (part, index) => (index % 2 ? <Jp key={index}>{part}</Jp> : part),
                )}
              </>
            )}
          </p>
        )}
      </Header>
      {paths ? (
        <Tracer
          key={question.id}
          kana={!question.guided && kanji ? (question.label ?? '') : question.kana}
          paths={paths}
          viewBox={data?.viewBox ?? '0 0 109 109'}
          guided={question.guided}
          startHint={!question.guided && kanji}
          demo={demo}
          onDemoEnd={() => setDemo(0)}
          onDone={onDone}
        />
      ) : (
        <Skeleton className={styles.traceCanvas} />
      )}
    </>
  )
}
