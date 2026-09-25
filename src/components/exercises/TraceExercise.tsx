import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { Jp, Skeleton } from '@/components/ui'
import type { TraceQuestion } from '@/domain/content'
import { useAid } from '@/hooks/useReadingAid'
import { useAsync } from '@/hooks/useAsync'
import { cx } from '@/lib/cx'
import { audioService, contentService } from '@/services'
import { romajiOf } from '@/services/local/contentService'
import { t } from '@/strings/id'
import { ListenButton } from './ListenButton'
import styles from './Exercises.module.css'

interface Point {
  x: number
  y: number
}

const SAMPLES = 24
const START_TOLERANCE = 18
const END_TOLERANCE = 22
const COVER_TOLERANCE = 11
const MIN_LENGTH_RATIO = 0.5
const HINT_AFTER_MISSES = 2
const MISTAKE_LIMIT = 2

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

function distanceToSegment(p: Point, a: Point, b: Point) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const length = dx * dx + dy * dy
  const ratio =
    length === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / length))
  return distance(p, { x: a.x + ratio * dx, y: a.y + ratio * dy })
}

function distanceToLine(p: Point, line: Point[]) {
  if (line.length === 1 && line[0]) return distance(p, line[0])
  let best = Infinity
  for (let i = 1; i < line.length; i += 1) {
    const a = line[i - 1]
    const b = line[i]
    if (a && b) best = Math.min(best, distanceToSegment(p, a, b))
  }
  return best
}

const lineLength = (line: Point[]) =>
  line.reduce((sum, point, i) => (i === 0 ? 0 : sum + distance(line[i - 1] ?? point, point)), 0)

/** Goresan diterima kalau mulai dan berakhir di tempat yang benar, dan mengikuti jalurnya. */
function matchesStroke(path: SVGPathElement, drawn: Point[]) {
  const total = path.getTotalLength()
  const samples = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const point = path.getPointAtLength((total * i) / SAMPLES)
    return { x: point.x, y: point.y }
  })
  const first = drawn[0]
  const last = drawn.at(-1)
  const start = samples[0]
  const end = samples.at(-1)
  if (!first || !last || !start || !end) return false
  if (distance(first, start) > START_TOLERANCE || distance(last, end) > END_TOLERANCE) return false
  if (lineLength(drawn) < total * MIN_LENGTH_RATIO) return false
  const cover =
    samples.reduce((sum, point) => sum + distanceToLine(point, drawn), 0) / samples.length
  return cover <= COVER_TOLERANCE
}

interface TracerProps {
  kana: string
  paths: string[]
  viewBox: string
  guided: boolean
  onDone: (hadMistake: boolean) => void
}

function Tracer({ kana, paths, viewBox, guided, onDone }: TracerProps) {
  const svg = useRef<SVGSVGElement>(null)
  const refs = useRef<(SVGPathElement | null)[]>([])
  const [done, setDone] = useState(0)
  const [drawn, setDrawn] = useState<Point[] | null>(null)
  const [misses, setMisses] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [shake, setShake] = useState(false)
  const [start, setStart] = useState<Point | null>(null)
  const finished = done >= paths.length
  const showGuide = !finished && (guided || misses >= HINT_AFTER_MISSES)

  useLayoutEffect(() => {
    const path = refs.current[done]
    if (!path) return
    const point = path.getPointAtLength(0)
    setStart({ x: point.x, y: point.y })
  }, [done])

  const toSvg = (event: PointerEvent<SVGSVGElement>): Point => {
    const element = svg.current
    const matrix = element?.getScreenCTM()
    if (!element || !matrix) return { x: 0, y: 0 }
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
    return { x: point.x, y: point.y }
  }

  const onDown = (event: PointerEvent<SVGSVGElement>) => {
    if (finished) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrawn([toSvg(event)])
  }

  const onMove = (event: PointerEvent<SVGSVGElement>) => {
    if (!drawn) return
    setDrawn([...drawn, toSvg(event)])
  }

  const onUp = () => {
    const path = refs.current[done]
    if (!drawn || !path) return
    setDrawn(null)
    if (matchesStroke(path, drawn)) {
      const next = done + 1
      setDone(next)
      setMisses(0)
      if (next >= paths.length) window.setTimeout(() => onDone(mistakes > MISTAKE_LIMIT), 300)
      return
    }
    setMisses(misses + 1)
    setMistakes(mistakes + 1)
    setShake(true)
    window.setTimeout(() => setShake(false), 250)
  }

  return (
    <div className={styles.traceWrap}>
      <svg
        ref={svg}
        viewBox={viewBox}
        className={cx(styles.traceCanvas, shake && styles.traceShake)}
        role="img"
        aria-label={t.questions.traceArea(kana)}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => setDrawn(null)}
      >
        <path d="M54.5 4V105M4 54.5H105" className={styles.traceGrid} />
        {paths.map((d, index) => (
          <path
            key={index}
            ref={(element) => {
              refs.current[index] = element
            }}
            d={d}
            className={cx(styles.traceBase, index < done && styles.traceDone)}
          />
        ))}
        {showGuide && paths[done] && (
          <>
            <path d={paths[done]} className={styles.traceGuide} />
            {start && <circle cx={start.x} cy={start.y} r={5} className={styles.traceStart} />}
          </>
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
          : misses >= HINT_AFTER_MISSES && !guided
            ? t.questions.traceHint
            : t.questions.traceStroke(done + 1, paths.length)}
      </p>
    </div>
  )
}

interface TraceExerciseProps {
  question: TraceQuestion
  autoAudio: boolean
  onDone: (hadMistake: boolean) => void
}

export function TraceExercise({ question, autoAudio, onDone }: TraceExerciseProps) {
  const data = useAsync(() => contentService.getStrokes(), [])
  const { audio } = useAid()
  const paths = data.data?.strokes[question.kana]

  useEffect(() => {
    if (autoAudio && audio) audioService.play(question.kana)
    return () => audioService.stop()
  }, [question, autoAudio, audio])

  return (
    <>
      <h1 className={styles.title}>{question.guided ? t.questions.L08 : t.questions.L08Free}</h1>
      <div className={styles.traceHead}>
        <Jp className={styles.traceKana}>{question.kana}</Jp>
        <span className={styles.traceRomaji}>{romajiOf(question.kana)}</span>
        <ListenButton text={question.kana} />
      </div>
      <p className={styles.traceHelp}>
        {question.guided ? t.questions.traceGuided : t.questions.traceFree}
      </p>
      {paths ? (
        <Tracer
          key={question.id}
          kana={question.kana}
          paths={paths}
          viewBox={data.data?.viewBox ?? '0 0 109 109'}
          guided={question.guided}
          onDone={onDone}
        />
      ) : (
        <Skeleton className={styles.traceCanvas} />
      )}
    </>
  )
}
