import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import suitcase from '@/assets/scene/koper.svg'
import { Button, Cat, Icon } from '@/components/ui'
import type { CityMeta } from '@/domain/content'
import { FIRST_CITY } from '@/domain/city'
import { useAppState } from '@/hooks/useAppState'
import { useCity } from '@/hooks/useCity'
import { useCourseView } from '@/hooks/useCourseView'
import { useScrollTop } from '@/hooks/useScrollTop'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import { t } from '@/strings'
import { CitySkyline, StationSign } from '../home/CityBoard'
import { isReturningToCity } from './cityVisit'
import styles from './CityArrival.module.css'

export interface CityArrivalSceneProps {
  city: CityMeta
  returning: boolean
  busy?: boolean
  error?: boolean
  onEnter: () => void
  onSkip?: () => void
}

/** Tampilan adegan kedatangan kota; dipakai rute `/tiba` dan pratinjau animasi demo. */
export function CityArrivalScene({
  city,
  returning,
  busy = false,
  error = false,
  onEnter,
  onSkip,
}: CityArrivalSceneProps) {
  const [reaction, setReaction] = useState(0)

  return (
    <main className={styles.screen} data-visit={returning ? 'return' : 'first'}>
      <div className={styles.top}>
        <Button variant="ghost" disabled={busy} onClick={onSkip ?? onEnter}>
          {t.cityArrival.skip}
        </Button>
      </div>

      <div className={styles.body}>
        <div className={styles.scene}>
          <div className={styles.landscape} aria-hidden="true">
            <CitySkyline city={city.id} />
            <span className={styles.platform} />
          </div>
          <div className={styles.board}>
            <StationSign city={city} showLevel={false} />
          </div>
          <span className={styles.luggage} aria-hidden="true">
            <img src={suitcase} alt="" />
          </span>
          <button
            type="button"
            className={styles.traveler}
            aria-label={t.cityArrival.greet}
            onClick={() => setReaction((value) => value + 1)}
          >
            <span className={styles.arrive}>
              <Cat
                key={reaction}
                mood="happy"
                reaction={reaction > 0 ? 'correct' : undefined}
                size="100%"
                label=""
              />
            </span>
          </button>
          <span className={cx(styles.stamp, returning && styles.stampReturned)}>
            <Icon name={returning ? 'seal' : 'check'} size={18} />
            {returning ? t.cityArrival.returnStamp : t.cityArrival.stamp}
          </span>
        </div>

        <h1 className={styles.title}>
          {returning ? t.cityArrival.returnTitle : t.cityArrival.title}
        </h1>
      </div>

      <div className={styles.foot}>
        {error && <p role="alert">{t.cityArrival.error}</p>}
        <Button block loading={busy} onClick={onEnter}>
          {returning ? t.cityArrival.returnStart(city.name) : t.cityArrival.start(city.name)}
        </Button>
      </div>
    </main>
  )
}

/** Satu perhentian singkat; tombol siap sejak awal, tanpa menunggu animasi. */
export function CityArrival() {
  useScrollTop()
  const { user } = useAppState()
  const view = useCourseView()
  const { city } = useCity(view)
  const navigate = useNavigate()
  const location = useLocation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const returningArrival =
    (location.state as { returningArrival?: boolean } | null)?.returningArrival === true
  const alreadyStamped = Boolean(user?.settings.arrivals?.includes(city.meta.id))
  const [returning] = useState(
    () => returningArrival || isReturningToCity(city, view, user?.settings.arrivals),
  )

  if (alreadyStamped && !returningArrival)
    return <Navigate to="/belajar" replace state={location.state} />

  const enter = async () => {
    if (busy) return
    setBusy(true)
    setError(false)
    try {
      await progressService.markArrival(city.meta.id)
      const nextState =
        location.state && typeof location.state === 'object'
          ? { ...(location.state as Record<string, unknown>) }
          : {}
      delete nextState.returningArrival
      if (!returning && !alreadyStamped && city.meta.id === FIRST_CITY) {
        nextState.justArrived = true
      }
      navigate('/belajar', {
        replace: true,
        state: Object.keys(nextState).length > 0 ? nextState : null,
      })
    } catch {
      setBusy(false)
      setError(true)
    }
  }

  return (
    <CityArrivalScene
      city={city.meta}
      returning={returning}
      busy={busy}
      error={error}
      onEnter={() => void enter()}
    />
  )
}
