import { useState } from 'react'
import { useNavigate } from 'react-router'
import { JlptBadge } from '@/components/app/JlptBadge'
import { Button, Cat } from '@/components/ui'
import type { CityMeta } from '@/domain/content'
import { progressService } from '@/services'
import { t } from '@/strings'
import { StationSign } from '../home/CityBoard'
import styles from './CityArrival.module.css'

export function CityArrival({ city, next }: { city: CityMeta; next: string }) {
  const navigate = useNavigate()
  const [starting, setStarting] = useState(false)

  const start = async () => {
    setStarting(true)
    try {
      await progressService.markArrival(city.id)
      navigate(next, { replace: true })
    } finally {
      setStarting(false)
    }
  }

  return (
    <main className={styles.root}>
      <section className={styles.card} aria-labelledby="city-welcome">
        <Cat mascot="atum" host mood="wave" size={96} label="" />
        <h1 id="city-welcome" className={styles.title}>
          {t.cityArrival.title(city.name)}
        </h1>
        <div className={styles.sign}>
          <StationSign city={city} />
        </div>
        <JlptBadge city={city.id} />
        {city.canDo?.[0] && <p className={styles.goal}>{city.canDo[0]}</p>}
        <Button block loading={starting} onClick={() => void start()}>
          {t.cityArrival.start}
        </Button>
      </section>
    </main>
  )
}
