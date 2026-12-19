import { FeedSoon, FeedSoonCard } from '@/components/app/FeedSoon'
import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { Segmented } from '@/components/app/Segmented'
import { Button, Icon, IconButton } from '@/components/ui'
import {
  citiesOf,
  HIDDEN_CITIES,
  isUpcomingLevel,
  ticketWait,
  UPCOMING_LEVELS,
} from '@/domain/city'
import type { CityView } from '@/domain/courseView'
import { firstOpenPlacementIndex } from '@/domain/cityPlacement'
import { kanaPassed } from '@/domain/kanaGate'
import { pawEvidence } from '@/domain/paw01'
import { pawsOfCity } from '@/domain/pawMap'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useCity } from '@/hooks/useCity'
import { course } from '@/services/local/contentService'
import { useCourseView } from '@/hooks/useCourseView'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import { StationSign } from '../home/CityBoard'
import { TicketSheet } from '../home/TicketSheet'
import styles from './CityPicker.module.css'

/** Pilih kota: kartu tiap kota dengan gambar, papan stasiun, progres, dan cara membukanya. */
export function CityPicker() {
  const navigate = useNavigate()
  const view = useCourseView()
  const { user, auth, progress } = useAppState()
  const admin = useAdmin()
  const { now } = useStats()
  const { city: current, select } = useCity(view)
  const [ticketTo, setTicketTo] = useState<CityView | null>(null)
  const [openId, setOpenId] = useState<string | null>(current.meta.id)
  const cards = useRef(new Map<string, HTMLElement>())
  // Kota yang belum rilis tidak tampil di daftar biasa; di sini ditampilkan sebagai kota berikutnya yang segera hadir.
  // Kota di level `UPCOMING_LEVELS` digabung ke kartu level "Segera hadir" tunggal agar tidak menggandakan kartu.
  const upcoming = useMemo(
    () =>
      citiesOf(course).filter(
        ({ id, jlptLevel }) =>
          HIDDEN_CITIES.includes(id) &&
          !isUpcomingLevel(jlptLevel ?? '') &&
          !view.cities.some((city) => city.meta.id === id),
      ),
    [view.cities],
  )
  const levels = useMemo(() => {
    const raw = [
      ...view.cities
        .map((city) => city.meta.jlptLevel)
        .filter((level): level is string => typeof level === 'string' && !isUpcomingLevel(level)),
      ...upcoming.map((city) => city.jlptLevel),
      ...UPCOMING_LEVELS,
    ].filter((level): level is string => Boolean(level))
    return [...new Set(raw)].sort((a, b) => Number(b.slice(1)) - Number(a.slice(1)))
  }, [view.cities, upcoming])
  const [selectedLevel, setSelectedLevel] = useState<string>(
    () => current.meta.jlptLevel ?? levels[0] ?? '',
  )
  const activeLevel = levels.includes(selectedLevel) ? selectedLevel : (levels[0] ?? '')
  const visibleCities = isUpcomingLevel(activeLevel)
    ? []
    : activeLevel
      ? view.cities.filter((city) => city.meta.jlptLevel === activeLevel)
      : view.cities
  const visibleUpcoming = isUpcomingLevel(activeLevel)
    ? []
    : activeLevel
      ? upcoming.filter((city) => city.jlptLevel === activeLevel)
      : upcoming
  const selectLevel = (nextLevel: string) => {
    setSelectedLevel(nextLevel)
    const inLevel = view.cities.filter((city) => city.meta.jlptLevel === nextLevel)
    if (inLevel.some((city) => city.meta.id === current.meta.id)) {
      setOpenId(current.meta.id)
    } else {
      setOpenId(inLevel[0]?.meta.id ?? null)
    }
  }
  const guestBlocked = !admin && auth.status === 'guest' && progress.guestLessonUsed
  const canFindLevel =
    (admin || kanaPassed(progress.kana)) &&
    firstOpenPlacementIndex(
      (pawId) =>
        progress.units[pawId]?.status === 'completed' ||
        Boolean(pawEvidence(progress, 'palm', pawId)),
    ) !== -1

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
        {levels.length > 1 && activeLevel && (
          <Segmented
            label={t.city.levelPickerTitle}
            value={activeLevel}
            options={levels.map((label) => ({
              value: label,
              label,
              ...(isUpcomingLevel(label) && { previewDescription: t.city.soon }),
            }))}
            onChange={selectLevel}
          />
        )}
        {visibleCities.map((city) => {
          const index = view.cities.indexOf(city)
          const previous = index > 0 ? view.cities[index - 1] : undefined
          const here = city.meta.id === current.meta.id
          const wait = ticketWait(user?.settings.ticketFailedAt?.[city.meta.id], now)
          const open = openId === city.meta.id
          const paws = pawsOfCity(city.meta.id)
          const pawsDone = paws.filter((paw) => pawEvidence(progress, 'palm', paw.id)).length
          const usePaws =
            paws.length > 0 &&
            pawsDone / paws.length >= city.unitsDone / Math.max(1, city.unitsTotal)
          const total = usePaws ? paws.length : city.unitsTotal
          const completed = usePaws ? pawsDone : city.unitsDone
          const fraction = completed / Math.max(1, total)
          const goals = (city.meta.canDo ?? []).slice(0, 3)
          const done = total > 0 && completed === total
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
                <StationSign city={city.meta} compact />
                <span className={styles.badges}>
                  {HIDDEN_CITIES.includes(city.meta.id) && (
                    <span className={cx(styles.chip, styles.lockBadge)}>{t.city.unreleased}</span>
                  )}
                  {!city.unlocked && (
                    <span className={cx(styles.chip, styles.lockBadge)}>
                      <Icon name="lock" size={16} />
                      {t.city.locked}
                    </span>
                  )}
                  {here && <span className={cx(styles.chip, styles.hereChip)}>{t.city.here}</span>}
                  {done && (
                    <span className={cx(styles.chip, styles.doneChip)}>
                      <Icon name="check" size={16} strokeWidth={3} />
                      {t.city.done}
                    </span>
                  )}
                </span>
              </button>
              <div
                className={styles.reveal}
                data-open={open || undefined}
                id={`kota-${city.meta.id}`}
              >
                <div className={styles.revealInner}>
                  <div className={styles.content}>
                    <div className={styles.progress}>
                      <span className={styles.thin} aria-hidden="true">
                        <span
                          className={cx(styles.thinFill, done && styles.thinDone)}
                          style={{ width: `${Math.round(fraction * 100)}%` }}
                        />
                      </span>
                      <span className={styles.micro}>
                        {usePaws ? t.city.paws(completed, total) : t.city.units(completed, total)}
                      </span>
                    </div>
                    {goals.length > 0 ? (
                      <ul className={styles.goals}>
                        {goals.map((line) => (
                          <li key={line}>
                            <Icon name="check" size={14} className={styles.goalCheck} />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className={styles.summary}>{city.meta.summary}</p>
                    )}
                    {city.unlocked ? (
                      <div className={styles.actions}>
                        <Button
                          block
                          variant={here ? 'secondary' : 'primary'}
                          onClick={() => void enter(city)}
                        >
                          {t.city.enter(city.meta.name)}
                        </Button>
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
        {visibleUpcoming.map((city) => (
          <section key={city.id} className={cx(styles.card, styles.locked)}>
            <div className={cx(styles.header, styles.soonHeader)}>
              <StationSign city={city} compact />
              <span className={styles.badges}>
                <span className={cx(styles.chip, styles.lockBadge)}>{t.city.soon}</span>
              </span>
            </div>
            <FeedSoon className={styles.upcomingStub} />
          </section>
        ))}
        {isUpcomingLevel(activeLevel) && (
          <FeedSoonCard
            size="lg"
            band={{ label: t.city.nextLine, badge: t.city.soon }}
            title={
              <>
                <span>JLPT {activeLevel}</span> {t.city.levelPreparing}
              </>
            }
          />
        )}
        {!isUpcomingLevel(activeLevel) && canFindLevel && (
          <Button
            block
            variant="secondary"
            icon={<Icon name="flag" size={18} />}
            onClick={() => navigate('/tes', { state: { returnTo: '/kota' } })}
          >
            {t.kanaGate.findLevel}
          </Button>
        )}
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
