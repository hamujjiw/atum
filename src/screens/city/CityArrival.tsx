import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import suitcase from '@/assets/scene/koper.svg'
import { Button, Cat, Icon } from '@/components/ui'
import { useAppState } from '@/hooks/useAppState'
import { useCity } from '@/hooks/useCity'
import { useCourseView } from '@/hooks/useCourseView'
import { useScrollTop } from '@/hooks/useScrollTop'
import { progressService } from '@/services'
import { t } from '@/strings'
import { CitySkyline, StationSign } from '../home/CityBoard'
import styles from './CityArrival.module.css'

/** Satu perhentian singkat; tombol siap sejak awal, tanpa menunggu animasi. */
export function CityArrival() {
  useScrollTop()
  const { user } = useAppState()
  const { city } = useCity(useCourseView())
  const navigate = useNavigate()
  const location = useLocation()
  const [busy, setBusy] = useState(false)
  const [reaction, setReaction] = useState(0)
  const [error, setError] = useState(false)

  if (user?.settings.arrivals?.includes(city.meta.id))
    return <Navigate to="/belajar" replace state={location.state} />

  const enter = async () => {
    if (busy) return
    setBusy(true)
    setError(false)
    try {
      await progressService.markArrival(city.meta.id)
      navigate('/belajar', { replace: true, state: location.state })
    } catch {
      setBusy(false)
      setError(true)
    }
  }

  return (
    <main className={styles.screen}>
      <div className={styles.top}>
        <Button variant="ghost" disabled={busy} onClick={() => void enter()}>
          {t.cityArrival.skip}
        </Button>
      </div>

      <div className={styles.body}>
        <div className={styles.scene}>
          <div className={styles.landscape} aria-hidden="true">
            <CitySkyline city={city.meta.id} />
            <span className={styles.platform} />
          </div>
          <div className={styles.board}>
            <StationSign city={city.meta} showLevel={false} />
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
          <span className={styles.stamp}>
            <Icon name="check" size={18} />
            {t.cityArrival.stamp}
          </span>
        </div>

        <h1 className={styles.title}>{t.cityArrival.title}</h1>
      </div>

      <div className={styles.foot}>
        {error && <p role="alert">{t.cityArrival.error}</p>}
        <Button block loading={busy} onClick={() => void enter()}>
          {t.cityArrival.start(city.meta.name)}
        </Button>
      </div>
    </main>
  )
}
