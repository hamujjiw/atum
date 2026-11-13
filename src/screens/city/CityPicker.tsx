import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import fukuokaArt from '@/assets/kota/fukuoka.svg'
import hiroshimaArt from '@/assets/kota/hiroshima.svg'
import okayamaArt from '@/assets/kota/okayama.jpg'
import page from '@/components/app/Page.module.css'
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
  const [openId, setOpenId] = useState<string | null>(current.meta.id)
  const cards = useRef(new Map<string, HTMLElement>())
  const arrivals = user?.settings.arrivals ?? []
  const guestBlocked = auth.status === 'guest' && progress.guestLessonUsed

  /** Satu kota terbuka sekaligus; kartu yang baru terbuka digulir ke layar setelah geraknya selesai. */
  const toggle = (id: string) => {
    const next = openId === id ? null : id
    setOpenId(next)
    if (next) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.setTimeout(
        () => cards.current.get(next)?.scrollIntoView({ block: 'nearest' }),
        calm ? 0 : 220,
      )
    }
  }

  const enter = async (city: CityView) => {
    await select(city.meta.id)
    navigate('/belajar')
  }

  return (
    <div className={styles.screen}>
      <header className={page.topBar}>
        <IconButton icon="chevronLeft" label={t.common.back} onClick={() => navigate('/belajar')} />
        <h1 className={page.topTitle}>{t.city.pickerTitle}</h1>
        <span aria-hidden="true" />
      </header>
      <main className={styles.body}>
        <p className={styles.lead}>{t.city.pickerBody}</p>
        {view.cities.map((city, index) => {
          const previous = view.cities[index - 1]
          const here = city.meta.id === current.meta.id
          const wait = ticketWait(user?.settings.ticketFailedAt?.[city.meta.id], now)
          const open = openId === city.meta.id
          const fraction = city.unitsDone / Math.max(1, city.unitsTotal)
          const done = city.unitsTotal > 0 && city.unitsDone === city.unitsTotal
          const arrived = city.meta.id === FIRST_CITY || arrivals.includes(city.meta.id)
          return (
            <section
              key={city.meta.id}
              className={cx(styles.card, here && styles.here, !city.unlocked && styles.locked)}
              ref={(node) => {
                if (node) cards.current.set(city.meta.id, node)
                else cards.current.delete(city.meta.id)
              }}
            >
              <button
                type="button"
                className={styles.header}
                aria-expanded={open}
                aria-controls={`kota-${city.meta.id}`}
                onClick={() => toggle(city.meta.id)}
              >
                <span className={styles.status}>
                  <span className={styles.number}>
                    {city.meta.level
                      ? t.city.numberLevel(index + 1, city.meta.level)
                      : t.city.number(index + 1, view.cities.length)}
                  </span>
                  <span className={styles.badges}>
                    {!city.unlocked && (
                      <span className={cx(styles.chip, styles.lockBadge)}>
                        <Icon name="lock" size={16} />
                        {t.city.locked}
                      </span>
                    )}
                    {here && (
                      <span className={cx(styles.chip, styles.hereChip)}>{t.city.here}</span>
                    )}
                    {done && (
                      <span className={cx(styles.chip, styles.doneChip)}>
                        <Icon name="check" size={16} strokeWidth={3} />
                        {t.city.done}
                      </span>
                    )}
                    <Icon name="chevronRight" size={20} className={styles.arrow} />
                  </span>
                </span>
                <StationSign city={city.meta} compact />
                <span className={styles.thin} aria-hidden="true">
                  <span
                    className={cx(styles.thinFill, done && styles.thinDone)}
                    style={{ width: `${Math.round(fraction * 100)}%` }}
                  />
                </span>
              </button>
              <div
                className={styles.reveal}
                data-open={open || undefined}
                id={`kota-${city.meta.id}`}
              >
                <div className={styles.revealInner}>
                  <div className={styles.art}>
                    {ART[city.meta.id] && <img src={ART[city.meta.id]} alt="" />}
                  </div>
                  <div className={styles.content}>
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
                      value={fraction}
                      label={t.city.units(city.unitsDone, city.unitsTotal)}
                      tone={done ? 'gold' : 'primary'}
                    />
                    <span className={styles.micro}>
                      {t.city.units(city.unitsDone, city.unitsTotal)}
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
                </div>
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
