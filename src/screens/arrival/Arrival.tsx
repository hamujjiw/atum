import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import clipBackdrop from '@/assets/kota/tiba-latar.jpg'
import clipTrain from '@/assets/kota/tiba-kereta.png'
import closeUp from '@/assets/kota/tiba-dekat.jpg'
import closeUpOpen from '@/assets/kota/tiba-dekat-buka.jpg'
import farShot from '@/assets/kota/tiba-jauh.jpg'
import { Button, Cat, Icon, Paw } from '@/components/ui'
import type { MascotId } from '@/domain/mascot'
import { citiesOf, FIRST_CITY, safeNext } from '@/domain/city'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { audioService, progressService } from '@/services'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import styles from './Arrival.module.css'
import { CityArrival } from './CityArrival'
import { PLACES } from './scenes'

/** Semua ukuran dan posisi di adegan memakai satuan gambar (400 x 616) supaya ikut mengecil di layar sempit. */
const u = (value: number) => `calc(var(--u) * ${value})`

const CAT_W = 120
/** Titik hilang kereta di klip pembuka. */
const VANISH = { x: 10, y: 233 }
/** Zoom dari bidikan jauh ke bidikan dekat: pintu di (189, 292) menjadi (159, 255). */
const ZOOM = { scale: 2.85, x: 204, y: 312 }
/** Kucing di bidikan dekat: ambang pintu, lantai peron di bawahnya, dan batas kanan layar. */
const SILL = { x: 159, y: 352, scale: 1.1 }
const FLOOR = { x: 128, y: 440, scale: 1.28 }
const OUT_RIGHT = 480
const CAT_SCALE = 1.2

type Step = 'rush' | 'stop' | 'wide' | 'zoom' | 'open' | 'out' | 'walk'

interface Spot {
  x: number
  y: number
  scale: number
  visible: boolean
  walking: boolean
  ms: number
  flip: 1 | -1
}

const hidden: Spot = { ...SILL, visible: false, walking: false, ms: 0, flip: 1 }

/** Layar tiba: Fukuoka punya rangkaian jalan-jalan sendiri, kota berikutnya memakai `CityArrival`. */
export function Arrival() {
  const [params] = useSearchParams()
  const next = safeNext(params.get('lanjut'))
  const city = citiesOf(course).find((entry) => entry.id === params.get('kota'))
  if (city && city.id !== FIRST_CITY) return <CityArrival city={city} next={next} />
  return <FukuokaArrival next={next} />
}

function FukuokaArrival({ next }: { next: string }) {
  const navigate = useNavigate()
  const { user } = useAppState()
  const [calm] = useState(reducedMotion)
  const lastPlace = PLACES.length - 1
  const [step, setStep] = useState<Step>(calm ? 'walk' : 'rush')
  const [place, setPlace] = useState(calm ? lastPlace : 0)
  // Latar tempat sebelumnya tetap di bawah selama latar baru memudar masuk, supaya tidak ada kedipan gelap.
  const [underArt, setUnderArt] = useState<string>(closeUpOpen)
  const [spot, setSpot] = useState<Spot>(
    calm
      ? {
          x: 205,
          y: PLACES[lastPlace]!.walkY,
          scale: CAT_SCALE,
          visible: true,
          walking: false,
          ms: 0,
          flip: 1,
        }
      : hidden,
  )
  const [found, setFound] = useState<MascotId[]>([])
  const [talking, setTalking] = useState<MascotId | null>(null)
  const [sound, setSound] = useState(user?.settings.music !== false)
  const timers = useRef<number[]>([])
  const talkTimer = useRef(0)

  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const enter = (index: number) => {
    const spec = PLACES[index]!
    setStep('walk')
    setPlace(index)
    setSpot({
      x: -70,
      y: spec.walkY,
      scale: CAT_SCALE,
      visible: true,
      walking: true,
      ms: 0,
      flip: 1,
    })
    // Kucing berhenti di tengah supaya fakta tempat sempat dibaca; Lanjut jalan membawanya ke tempat berikutnya.
    later(80, () =>
      setSpot({
        x: 205,
        y: spec.walkY,
        scale: CAT_SCALE,
        visible: true,
        walking: true,
        ms: 3000,
        flip: 1,
      }),
    )
    later(3100, () => setSpot((current) => ({ ...current, walking: false, ms: 0 })))
  }

  const walkOn = () => {
    if (place >= lastPlace || spot.walking) return
    setSpot((current) => ({ ...current, x: OUT_RIGHT, walking: true, ms: 1800 }))
    later(1850, () => enter(place + 1))
  }

  useEffect(() => {
    const pending = timers.current
    // Hanya musik jazz pelan, tanpa efek kereta atau suasana tempat.
    audioService.startMusic()
    if (calm) return () => audioService.stopMusic()
    later(2900, () => setStep('stop'))
    later(3500, () => setStep('wide'))
    later(5200, () => setStep('zoom'))
    later(7000, () => setStep('open'))
    later(7700, () => {
      setSpot({ ...SILL, visible: true, walking: false, ms: 0, flip: 1 })
      setStep('out')
    })
    later(8400, () => setSpot({ ...FLOOR, visible: true, walking: true, ms: 650, flip: 1 }))
    later(9100, () =>
      setSpot({ ...FLOOR, x: OUT_RIGHT, visible: true, walking: true, ms: 2400, flip: 1 }),
    )
    later(11600, () => enter(0))
    return () => {
      for (const id of pending) window.clearTimeout(id)
      window.clearTimeout(talkTimer.current)
      audioService.stopMusic()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calm])

  const skip = () => {
    for (const id of timers.current) window.clearTimeout(id)
    timers.current = []
    setStep('walk')
    setPlace(lastPlace)
    setSpot({
      x: 205,
      y: PLACES[lastPlace]!.walkY,
      scale: CAT_SCALE,
      visible: true,
      walking: false,
      ms: 0,
      flip: 1,
    })
  }

  const toggleSound = () => {
    const on = !sound
    setSound(on)
    void progressService.updateSettings({ music: on }).then(() => {
      if (on) audioService.startMusic()
      else audioService.stopMusic()
    })
  }

  const meet = (id: MascotId) => {
    setFound((current) => (current.includes(id) ? current : [...current, id]))
    setTalking(id)
    window.clearTimeout(talkTimer.current)
    talkTimer.current = window.setTimeout(() => setTalking(null), 2800)
  }

  const start = async () => {
    await progressService.markArrival(FIRST_CITY)
    navigate(next, { replace: true })
  }

  useEffect(() => {
    // Semua gambar tempat dimuat dan didekode sejak awal, jadi pergantian latar tidak menunggu unduhan.
    for (const entry of PLACES)
      for (const src of [entry.art, entry.front, entry.over]) {
        if (!src) continue
        const image = new Image()
        image.src = src
        void image.decode().catch(() => undefined)
      }
  }, [])

  const placeArt = PLACES[place]!.art
  const onPlaces = step === 'walk'
  useEffect(() => {
    if (!onPlaces) return
    const timer = window.setTimeout(() => setUnderArt(placeArt), 500)
    return () => window.clearTimeout(timer)
  }, [placeArt, onPlaces])

  const spec = PLACES[place]!
  const walking = step === 'walk'
  const finale = walking && place === lastPlace
  const filmOn = step === 'wide' || step === 'zoom'
  const closeOn = step === 'zoom' || step === 'open' || step === 'out'
  const hint = !walking
    ? t.arrival.waiting
    : found.length === PLACES.length
      ? t.arrival.allFound
      : t.arrival.walking

  const me = (
    <span
      className={styles.me}
      aria-hidden="true"
      style={
        {
          left: u(spot.x),
          top: u(spot.y),
          width: u(CAT_W),
          opacity: spot.visible ? 1 : 0,
          '--ms': `${spot.ms}ms`,
          '--scale': spot.scale,
          '--flip': spot.flip,
        } as CSSProperties
      }
    >
      <span className={cx(styles.ground, spot.walking && styles.groundWalk)} />
      <span className={styles.flip}>
        <Cat
          stage={user?.stats.catStage ?? 'bayi'}
          mood={spot.walking ? 'walk' : 'idle'}
          size="100%"
          label=""
        />
      </span>
    </span>
  )

  return (
    <main className={styles.root}>
      <div className={styles.view}>
        <div className={styles.stage}>
          {!walking && (
            <>
              <div
                className={cx(
                  styles.opening,
                  step !== 'rush' && step !== 'stop' && styles.openingOff,
                )}
              >
                <img className={styles.fill} src={clipBackdrop} alt="" />
                <div
                  className={cx(styles.rush, step !== 'rush' && styles.rushDone)}
                  style={{ transformOrigin: `${u(VANISH.x)} ${u(VANISH.y)}` }}
                >
                  <img className={styles.fill} src={clipTrain} alt="" />
                </div>
                <svg
                  className={cx(styles.fill, styles.speed, step !== 'rush' && styles.speedOff)}
                  viewBox="0 0 400 616"
                  aria-hidden="true"
                >
                  {Array.from({ length: 26 }, (_, index) => {
                    const angle = (index / 26) * Math.PI * 2
                    const inner = 70 + ((index * 37) % 60)
                    return (
                      <line
                        key={index}
                        x1={VANISH.x + Math.cos(angle) * inner}
                        y1={VANISH.y + Math.sin(angle) * inner}
                        x2={VANISH.x + Math.cos(angle) * 520}
                        y2={VANISH.y + Math.sin(angle) * 520}
                      />
                    )
                  })}
                </svg>
              </div>
              <div
                className={cx(styles.shake, step !== 'rush' && step !== 'stop' && styles.shaking)}
              >
                <div className={cx(styles.film, filmOn && styles.filmOn)}>
                  <div
                    className={cx(styles.zoomer, step === 'zoom' && styles.zoomIn)}
                    style={
                      {
                        transformOrigin: `${u(ZOOM.x)} ${u(ZOOM.y)}`,
                        '--zoom': ZOOM.scale,
                      } as CSSProperties
                    }
                  >
                    <img className={styles.fill} src={farShot} alt="" />
                  </div>
                </div>
                <div className={cx(styles.close, closeOn && styles.closeOn)}>
                  <img className={styles.fill} src={closeUp} alt="" />
                  <img
                    className={cx(
                      styles.fill,
                      styles.door,
                      (step === 'open' || step === 'out') && styles.doorOpen,
                    )}
                    src={closeUpOpen}
                    alt=""
                  />
                  {step === 'out' && me}
                </div>
              </div>
            </>
          )}
          {walking && <img className={styles.fill} src={underArt} alt="" />}
          {walking && (
            <div className={styles.place} key={spec.id}>
              <img className={styles.fill} src={spec.art} alt="" />
              <button
                type="button"
                className={styles.host}
                style={{
                  left: u(spec.host.x),
                  top: u(spec.host.y),
                  width: u(spec.host.width),
                }}
                onClick={() => meet(spec.host.id)}
                aria-label={t.mascots[spec.host.id].name}
              >
                <span className={styles.hostArt}>
                  <Cat
                    stage="remaja"
                    mascot={spec.host.id}
                    host
                    mood={talking === spec.host.id ? 'wave' : 'idle'}
                    size="100%"
                    label=""
                  />
                </span>
              </button>
              <img className={cx(styles.fill, styles.front)} src={spec.front} alt="" />
              {talking === spec.host.id && (
                <p
                  className={styles.bubble}
                  role="status"
                  style={{
                    left: u(Math.min(Math.max(spec.host.x, 118), 282)),
                    top: u(spec.host.y - 84),
                  }}
                >
                  <b className={styles.bubbleName}>{t.mascots[spec.host.id].name}</b>
                  {t.arrival.host[spec.host.id]}
                </p>
              )}
              {me}
              {spec.over && <img className={cx(styles.fill, styles.over)} src={spec.over} alt="" />}
            </div>
          )}
        </div>
        {walking && (
          <aside
            key={spec.id}
            className={cx(styles.fact, talking && styles.factAway)}
            aria-live="polite"
          >
            <b className={styles.factLabel}>{t.arrival.factLabel}</b>
            {t.arrival.facts[spec.id]}
          </aside>
        )}
        <button
          type="button"
          className={styles.sound}
          aria-pressed={sound}
          aria-label={sound ? t.arrival.soundOff : t.arrival.soundOn}
          onClick={toggleSound}
        >
          <Icon name={sound ? 'music' : 'musicOff'} size={20} strokeWidth={2.2} />
        </button>
        {!finale && (
          <button type="button" className={styles.skip} onClick={skip}>
            {t.arrival.skip}
          </button>
        )}
      </div>

      <section className={styles.panel}>
        <div className={styles.head}>
          <h1 className={styles.title}>{t.arrival.title}</h1>
          {walking && (
            <span
              className={styles.found}
              role="img"
              aria-label={t.arrival.found(found.length, PLACES.length)}
            >
              {PLACES.map(({ host }) => (
                <Paw key={host.id} size={20} filled={found.includes(host.id) ? 5 : 0} />
              ))}
            </span>
          )}
        </div>
        <p className={styles.hint}>{hint}</p>
        {walking && !finale ? (
          <Button block onClick={walkOn} disabled={spot.walking}>
            {t.arrival.walkOn}
          </Button>
        ) : (
          <Button block onClick={() => void start()} disabled={!finale || spot.walking}>
            {t.arrival.start}
          </Button>
        )}
      </section>
    </main>
  )
}
