import { useState } from 'react'
import { useNavigate } from 'react-router'
import fukuokaArt from '@/assets/kota/fukuoka.svg'
import hiroshimaArt from '@/assets/kota/hiroshima.svg'
import okayamaArt from '@/assets/kota/okayama.jpg'
import { Button, Icon, IconButton, ProgressBar } from '@/components/ui'
import { arrivalPath, FIRST_CITY, ticketWait } from '@/domain/city'
import type { CityView } from '@/domain/courseView'
import { useAppState } from '@/hooks/useAppState'
import { useCity } from '@/hooks/useCity'
import { useCourseView } from '@/hooks/useCourseView'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import { StationSign } from '../home/CityBoard'
import { TicketSheet } from '../home/TicketSheet'
import styles from './CityPicker.module.css'

const ART: Record<string, string> = {
  fukuoka: fukuokaArt,
  hiroshima: hiroshimaArt,
  okayama: okayamaArt,
}

/** Pilih kota: kartu tiap kota dengan gambar, papan stasiun, progres, dan cara membukanya. */
export function CityPicker() {
  const navigate = useNavigate()
  const view = useCourseView()
  const { user, auth, progress } = useAppState()
  const { now } = useStats()
  const { city: current, select } = useCity(view)
  const [ticketTo, setTicketTo] = useState<CityView | null>(null)
  const arrivals = user?.settings.arrivals ?? []
  const guestBlocked = auth.status === 'guest' && progress.guestLessonUsed

  const enter = async (city: CityView) => {
    await select(city.meta.id)
    navigate('/belajar')
  }

  return (
    <div className={styles.screen}>
      <header className={styles.top}>
        <IconButton icon="chevronLeft" label={t.common.back} onClick={() => navigate('/belajar')} />
        <h1 className={styles.title}>{t.city.pickerTitle}</h1>
      </header>
      <main className={styles.body}>
        <p className={styles.lead}>{t.city.pickerBody}</p>
        {view.cities.map((city, index) => {
          const previous = view.cities[index - 1]
          const here = city.meta.id === current.meta.id
          const wait = ticketWait(user?.settings.ticketFailedAt?.[city.meta.id], now)
          const arrived = city.meta.id === FIRST_CITY || arrivals.includes(city.meta.id)
          return (
            <section
              key={city.meta.id}
              className={cx(styles.card, here && styles.here, !city.unlocked && styles.locked)}
            >
              <div className={styles.art}>
                {ART[city.meta.id] && <img src={ART[city.meta.id]} alt="" />}
                <span className={styles.number}>
                  {city.meta.level
                    ? t.city.numberLevel(index + 1, city.meta.level)
                    : t.city.number(index + 1, view.cities.length)}
                </span>
                {here && <span className={styles.chip}>{t.city.here}</span>}
                {!city.unlocked && (
                  <span className={styles.lockBadge}>
                    <Icon name="lock" size={16} />
                    {t.city.locked}
                  </span>
                )}
              </div>
              <div className={styles.content}>
                <StationSign city={city.meta} compact />
                {city.meta.canDo?.length ? (
                  <div className={styles.canDo}>
                    <h3 className={styles.canDoTitle}>{t.city.canDoTitle}</h3>
                    <ul>
                      {city.meta.canDo.map((line) => (
                        <li key={line}>
                          <Icon name="check" size={14} strokeWidth={3} />
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className={styles.summary}>{city.meta.summary}</p>
                )}
                <ProgressBar
                  value={city.unitsDone / Math.max(1, city.unitsTotal)}
                  label={t.city.units(city.unitsDone, city.unitsTotal)}
                  tone={city.unitsDone === city.unitsTotal ? 'gold' : 'primary'}
                />
                <span className={styles.micro}>
                  {t.city.units(city.unitsDone, city.unitsTotal)}
                  {city.unlocked && city.stages.some((stage) => !stage.meta.available)
                    ? ` · ${t.city.partial}`
                    : ''}
                </span>
                {city.unlocked ? (
                  <div className={styles.actions}>
                    <Button
                      block
                      variant={here ? 'secondary' : 'primary'}
                      onClick={() => void enter(city)}
                    >
                      {t.city.enter(city.meta.name)}
                    </Button>
                    {arrived && (
                      <button
                        type="button"
                        className={styles.replay}
                        onClick={() => navigate(arrivalPath('/kota', city.meta.id))}
                      >
                        {t.city.replay}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className={styles.actions}>
                    {previous && (
                      <p className={styles.how}>{t.city.unlockHow(previous.meta.name)}</p>
                    )}
                    <Button
                      block
                      variant="secondary"
                      disabled={wait > 0 || !previous}
                      onClick={() => setTicketTo(city)}
                      icon={<Icon name="ticket" size={20} strokeWidth={2.2} />}
                    >
                      {wait > 0
                        ? t.city.ticketWait(Math.ceil(wait / 3_600_000))
                        : t.city.ticketTake}
                    </Button>
                  </div>
                )}
              </div>
            </section>
          )
        })}
      </main>
      <TicketSheet
        to={ticketTo}
        from={ticketTo ? (view.cities[view.cities.indexOf(ticketTo) - 1] ?? null) : null}
        onClose={() => setTicketTo(null)}
        onStart={(target) => {
          setTicketTo(null)
          navigate(
            guestBlocked ? `/masuk?dari=%2Ftiket%2F${target.meta.id}` : `/tiket/${target.meta.id}`,
          )
        }}
      />
    </div>
  )
}
