import { useLayoutEffect, useRef } from 'react'
import { Jp } from '@/components/ui'
import { citiesOf, HIDDEN_CITIES, UPCOMING_LEVELS } from '@/domain/city'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import { CityStamp } from '../letter/CityStamp'
import { CITY_POINTS, JAPAN_PATH } from './japanMap'
import styles from './RouteMap.module.css'

type Point = readonly [number, number]

const START: Point = [54, 58]
const END: Point = CITY_POINTS.tokyo ?? [0, 0]
const stops = citiesOf(course)
  .filter(({ id }) => !HIDDEN_CITIES.includes(id))
  .map((city) => ({ ...city, at: CITY_POINTS[city.id] ?? START }))

/** Level di atas kota terakhir: garis titik-titik ke Tokyo sampai kotanya dibuka. */
const SOON_LEVEL = UPCOMING_LEVELS[0]
/** Bagian peta yang terlihat setelah kamera mundur; rute sampai Sendai butuh ruang ke utara. */
const VIEW = SOON_LEVEL
  ? { left: -5, top: -4, width: 345, height: 258 }
  : { left: 0, top: -30, width: 350, height: 275 }

/** Label level di peta penuh, di atas garisnya. */
const LEVELS = (
  [
    { level: 'N5', at: [90, 98] },
    { level: 'N4', at: [146, 80] },
    { level: 'N3', at: [206, 64] },
    { level: 'N2', at: [274, 48] },
  ] satisfies { level: string; at: Point }[]
).filter(({ level }) => stops.some((city) => city.jlptLevel === level))

/** Kapan garis sampai di tiap kota, dalam milidetik; jeda sebentar supaya perangkonya terbaca. */
const FIRST_ARRIVAL = 850
const STOP_TIME = stops.length > 7 ? 460 : 560
const HOLD = 0.3
const arrival = (index: number) => FIRST_ARRIVAL + index * STOP_TIME
const ZOOM_OUT = arrival(stops.length - 1) + 520
const SOON = ZOOM_OUT + 700
const DURATION = SOON + 300

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const ease = (value: number) => {
  const x = clamp(value)
  return x * x * (3 - 2 * x)
}
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount

interface Sample {
  x: number
  y: number
  /** Jarak dari Fukuoka di sepanjang rel, satuan peta. */
  s: number
}

/** Rel melengkung lewat semua kota (Catmull-Rom), dan jarak tiap kota di rel itu. */
function buildTrack(points: Point[]) {
  const samples: Sample[] = [{ x: points[0]![0], y: points[0]![1], s: 0 }]
  const marks = [0]
  const STEPS = 18
  for (let i = 0; i < points.length - 1; i++) {
    const [p1, p2] = [points[i]!, points[i + 1]!]
    const [p0, p3] = [points[i - 1] ?? p1, points[i + 2] ?? p2]
    for (let k = 1; k <= STEPS; k++) {
      const u = k / STEPS
      const at = (axis: 0 | 1) =>
        0.5 *
        (2 * p1[axis] +
          (p2[axis] - p0[axis]) * u +
          (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * u * u +
          (3 * p1[axis] - p0[axis] - 3 * p2[axis] + p3[axis]) * u * u * u)
      const last = samples.at(-1)!
      const [x, y] = [at(0), at(1)]
      samples.push({ x, y, s: last.s + Math.hypot(x - last.x, y - last.y) })
    }
    marks.push(samples.at(-1)!.s)
  }
  return { samples, marks }
}

const { samples, marks } = buildTrack(stops.map(({ at }) => at))
const TRACK = marks.at(-1)!

function onTrack(distance: number): { x: number; y: number; angle: number } {
  const s = Math.min(TRACK, Math.max(0, distance))
  let index = samples.findIndex((sample) => sample.s >= s)
  if (index < 1) index = 1
  const [a, b] = [samples[index - 1]!, samples[index]!]
  const amount = (s - a.s) / (b.s - a.s || 1)
  return {
    x: mix(a.x, b.x, amount),
    y: mix(a.y, b.y, amount),
    angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
  }
}

/** Kota tempat level berganti, ditambah kedua ujung rel; hanya ini yang bertitik di peta penuh. */
const isBorder = (index: number) =>
  index === 0 || stops[index]!.jlptLevel !== stops[index + 1]?.jlptLevel

function headAt(time: number): number {
  for (let index = 1; index < stops.length; index++) {
    if (time > arrival(index) && index < stops.length - 1) continue
    const start = arrival(index - 1) + STOP_TIME * HOLD
    const amount = ease((time - start) / (arrival(index) - start))
    return mix(marks[index - 1]!, marks[index]!, amount)
  }
  return 0
}

/** Kota yang berdekatan (Kobe sampai Kyoto) dilihat dari lebih dekat. */
const cameraZoom = (x: number) => mix(1.75, 3, ease((x - 54) / 115))

/** Jarak antargerbong di layar, dalam piksel. */
const CAR_GAP = 28
const CARS = ['nose', 'car', 'tail'] as const

/** Peta Jepang yang mengikuti garis rute dari kana ke kota terakhir, lalu mundur sampai seluruh rute terlihat. */
export function RouteMap({ skipKana }: { skipKana: boolean }) {
  const box = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = box.current
    if (!root) return
    const find = (name: string) => [...root.querySelectorAll<HTMLElement>(`[data-part='${name}']`)]
    const [land] = find('land')
    const [ferry] = find('ferry')
    const [bed] = find('bed')
    const rails = find('rail')
    const cars = find('train').sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order))
    const [soonLine] = find('soon-line')
    const placed = [...root.querySelectorAll<HTMLElement>('[data-x]')].map((element) => ({
      element,
      x: Number(element.dataset.x),
      y: Number(element.dataset.y),
    }))
    const dots = find('dot')
    const stamps = find('stamp')
    const levels = find('level')
    const soon = find('soon')
    let time = reducedMotion() ? DURATION : 0
    let { width, height } = root.getBoundingClientRect()
    /** Atribut hanya ditulis saat berubah supaya HP lambat tidak menghitung ulang gaya di tiap frame. */
    const set = (element: HTMLElement, value: boolean, key = 'on') => {
      const next = String(value)
      if (element.dataset[key] !== next) element.dataset[key] = next
    }

    const draw = () => {
      set(root, time >= ZOOM_OUT + 250, 'wide')
      const base = Math.min(width / VIEW.width, height / VIEW.height)
      const travelled = headAt(time)
      const head = onTrack(travelled)
      const out = ease((time - ZOOM_OUT) / 750)
      const zoom = base * mix(cameraZoom(head.x), 1, out)
      // Kamera mulai di antara kana dan Fukuoka supaya daratan langsung terlihat, lalu mengikuti ujung garis.
      const follow = ease((time - FIRST_ARRIVAL) / STOP_TIME)
      const x = width / 2 - zoom * mix(mix(72, head.x, follow), VIEW.left + VIEW.width / 2, out)
      const y =
        height / 2 - zoom * mix(mix(114, head.y - 8, follow), VIEW.top + VIEW.height / 2, out)
      const place = (px: number, py: number) => `translate(${x + zoom * px}px, ${y + zoom * py}px)`

      land?.setAttribute('transform', `translate(${x} ${y}) scale(${zoom})`)
      const at = (p: Point) => `${x + zoom * p[0]} ${y + zoom * p[1]}`
      const rail = (from: number, to: number) => {
        const [first, last] = [onTrack(from), onTrack(to)]
        const inside = samples.filter((sample) => sample.s > from && sample.s < to)
        return `M${[first, ...inside, last].map((p) => at([p.x, p.y])).join('L')}`
      }
      const dock = stops[0]!.at
      const crossing = ease((time - 200) / (FIRST_ARRIVAL - 200))
      ferry?.setAttribute(
        'd',
        `M${at(START)}L${at([mix(START[0], dock[0], crossing), mix(START[1], dock[1], crossing)])}`,
      )
      bed?.setAttribute('d', rail(0, TRACK))
      const done = travelled > 0 ? rail(0, travelled) : ''
      for (const path of rails) path.setAttribute('d', done)
      cars.forEach((car, index) => {
        const distance = travelled - (index * CAR_GAP) / zoom
        const spot = onTrack(distance)
        car.setAttribute(
          'transform',
          `translate(${at([spot.x, spot.y])}) rotate(${spot.angle}) scale(${mix(1, 0.6, out)})`,
        )
        car.style.opacity = String(time < FIRST_ARRIVAL || distance < 0 ? 0 : 1 - out)
      })
      if (out > 0) soonLine?.setAttribute('d', `M${at(stops.at(-1)!.at)}L${at(END)}`)
      for (const item of placed) item.element.style.transform = place(item.x, item.y)
      dots.forEach((dot, index) => {
        set(dot, time >= arrival(index))
      })
      stamps.forEach((stamp, index) => {
        const last = index === stamps.length - 1
        const end = last ? ZOOM_OUT + 100 : arrival(index + 1) - 90
        set(stamp, time >= arrival(index) - 60 && time < end)
      })
      levels.forEach((level) => {
        set(level, time >= ZOOM_OUT + 380)
      })
      ;[...soon, ...(soonLine ? [soonLine] : [])].forEach((element) => {
        set(element, time >= SOON)
      })
    }

    draw()
    const observer = new ResizeObserver(() => {
      ;({ width, height } = root.getBoundingClientRect())
      draw()
    })
    observer.observe(root)
    let frame = 0
    let previous: number | undefined
    const tick = (now: number) => {
      // Lompatan waktu saat tab disembunyikan tidak ikut dihitung.
      time += Math.min(64, now - (previous ?? now))
      previous = now
      draw()
      if (time < DURATION) frame = requestAnimationFrame(tick)
    }
    if (time < DURATION) frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [])

  const spot = ([x, y]: Point) => ({ 'data-x': x, 'data-y': y })
  return (
    <div ref={box} className={styles.map}>
      <svg aria-hidden="true" focusable="false">
        <g data-part="land">
          <path className={styles.land} d={JAPAN_PATH} />
        </g>
        {SOON_LEVEL && <path data-part="soon-line" className={styles.soonLine} />}
        <path data-part="ferry" className={styles.ferry} />
        <path data-part="bed" className={styles.bed} />
        <path data-part="rail" className={styles.rail} />
        <path data-part="rail" className={styles.sleepers} />
      </svg>
      <div aria-hidden="true">
        {stops.map((city, index) => (
          <span
            key={city.id}
            data-part="dot"
            data-border={isBorder(index)}
            className={styles.dot}
            {...spot(city.at)}
          />
        ))}
        {SOON_LEVEL && (
          <span data-part="soon" className={cx(styles.dot, styles.dotSoon)} {...spot(END)} />
        )}
        <svg className={styles.train} focusable="false">
          {[...CARS.keys()].reverse().map((index) => (
            <g key={CARS[index]} data-part="train" data-order={index}>
              <path
                className={styles.trainBody}
                d={
                  CARS[index] === 'car'
                    ? 'M-11 -9H11Q13 -9 13 -7V7Q13 9 11 9H-11Q-13 9 -13 7V-7Q-13 -9 -11 -9Z'
                    : 'M-11 -9H4C13 -9 20 -4 20 0S13 9 4 9H-11Q-13 9 -13 7V-7Q-13 -9 -11 -9Z'
                }
                transform={CARS[index] === 'tail' ? 'scale(-1 1)' : undefined}
              />
              {CARS[index] === 'car' ? (
                <rect className={styles.trainRoof} x="-8" y="-3.5" width="16" height="7" rx="3" />
              ) : (
                <g transform={CARS[index] === 'tail' ? 'scale(-1 1)' : undefined}>
                  <rect className={styles.trainRoof} x="-9" y="-3.5" width="11" height="7" rx="3" />
                  <path className={styles.trainGlass} d="M6 -5.2Q13 -4 13 0T6 5.2Q8.6 0 6 -5.2Z" />
                </g>
              )}
            </g>
          ))}
        </svg>
        {stops.map((city) => (
          <span key={city.id} data-part="stamp" className={styles.stop} {...spot(city.at)}>
            <span className={styles.stopCard}>
              <CityStamp place={city.id} mark={false} className={styles.stamp} />
              <span className={styles.stopName}>{city.name}</span>
            </span>
          </span>
        ))}
      </div>
      <ol role="list" aria-labelledby="judul-langkah">
        <li className={styles.label} data-on="true" {...spot(START)}>
          <span className={cx(styles.pill, styles.kana)}>
            <Jp>あ</Jp>
            {skipKana ? t.onboarding.routeKanaTest : t.onboarding.routeKana}
          </span>
        </li>
        {LEVELS.map(({ level, at }) => (
          <li key={level} data-part="level" className={styles.label} {...spot(at)}>
            <span className={styles.pill}>{level}</span>
            <span className="sr-only">
              {stops
                .filter(({ jlptLevel }) => jlptLevel === level)
                .map(({ name }) => name)
                .join(', ')}
            </span>
          </li>
        ))}
        {SOON_LEVEL && (
          <li data-part="soon" className={styles.label} {...spot([END[0] - 26, END[1] + 44])}>
            <span className={cx(styles.pill, styles.pillSoon)}>
              {t.onboarding.routeSoon(SOON_LEVEL)}
            </span>
          </li>
        )}
      </ol>
    </div>
  )
}
