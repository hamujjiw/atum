import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { DrillGrid, DrillTile } from '@/components/app/DrillTile'
import { FeedSoonCard } from '@/components/app/FeedSoon'
import { Segmented } from '@/components/app/Segmented'
import { Button, Icon, type IconName } from '@/components/ui'
import { citiesOf, isUpcomingLevel, UPCOMING_LEVELS, type UpcomingLevel } from '@/domain/city'
import {
  SIMULATIONS,
  simulationPawProgress,
  simulationReleased,
  simulationState,
  type SimulationLevel,
} from '@/domain/examMode'
import { LATSOL_TYPES, type LatsolLevel, type LatsolType } from '@/domain/latsol'
import { useGuestGate } from '@/hooks/useGuestGate'
import { usePaidLock } from '@/hooks/useAccess'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import styles from './ExamHub.module.css'
import { practiceList } from './phaseTarget'

const courseCities = citiesOf(course)
const levelOfCity = (id: string) => courseCities.find((entry) => entry.id === id)?.jlptLevel ?? ''
const SIM_LEVELS: SimulationLevel[] = ['N5', 'N4', 'N3', 'N2']

const LATSOL_ICONS: Record<LatsolType, IconName> = {
  kosakata: 'cards',
  tatabahasa: 'puzzle',
  membaca: 'book',
  mendengar: 'headphones',
}

/** Catatan halus di materi yang masih gratis dan nanti ikut paket (keputusan pemilik, 23 Desember 2026). */
function PreviewNote({ text }: { text: string }) {
  return (
    <p className={styles.preview}>
      <Icon name="sakura" size={18} />
      <span>{text}</span>
    </p>
  )
}

/** Isi segmen Ujian di tab Ulangan: Latihan soal JLPT di sorotan utama, diikuti Simulasi JLPT dan latihan ujian tahap. */
export function ExamHub() {
  const { go, prompt: guestPrompt } = useGuestGate()
  const navigate = useNavigate()
  const { progress } = useAppState()
  const admin = useAdmin()
  const { preview } = usePaidLock()
  const [now] = useState(() => Date.now())
  const availableLevels = SIM_LEVELS.filter(
    (level) => !isUpcomingLevel(level) && (admin || simulationReleased(level)),
  )
  const latsolLevels: (LatsolLevel | UpcomingLevel)[] = [...availableLevels, ...UPCOMING_LEVELS]
  const [latsolLevel, setLatsolLevel] = useState<LatsolLevel | UpcomingLevel>('N5')
  const activeLatsolLevel: LatsolLevel | UpcomingLevel = latsolLevels.includes(latsolLevel)
    ? latsolLevel
    : (availableLevels[0] ?? 'N5')
  const latsolUpcoming = isUpcomingLevel(activeLatsolLevel)
  const levelPills = availableLevels.map((level) => {
    const paws = simulationPawProgress(progress, level)
    const sim = simulationState(progress.units[SIMULATIONS[level].unit], now)
    return { level, done: paws.done, total: paws.total, passed: sim.passed }
  })
  const practice = practiceList(progress, admin).filter(
    (entry) => !isUpcomingLevel(levelOfCity(entry.target.city)),
  )
  const practiceOpen = practice.filter((entry) => entry.open)
  const practiceCities = useMemo(
    () => [
      ...practiceOpen
        .reduce((groups, entry) => {
          groups.set(entry.target.city, [...(groups.get(entry.target.city) ?? []), entry])
          return groups
        }, new Map<string, typeof practiceOpen>())
        .entries(),
    ],
    [practiceOpen],
  )
  const practiceLevels = useMemo(
    () =>
      [...new Set(practiceCities.map(([city]) => levelOfCity(city)).filter(Boolean))].sort(
        (a, b) => Number(b.slice(1)) - Number(a.slice(1)),
      ),
    [practiceCities],
  )
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null)
  const activeLevel =
    selectedLevel && practiceLevels.includes(selectedLevel)
      ? selectedLevel
      : (practiceLevels.at(-1) ?? '')
  const visiblePracticeCities =
    practiceLevels.length > 1 && activeLevel
      ? practiceCities.filter(([city]) => levelOfCity(city) === activeLevel)
      : practiceCities

  return (
    <div className={styles.hub}>
      {availableLevels.length > 0 && (
        <section className={cx(styles.card, styles.latsolCard)} aria-labelledby="hub-latsol-title">
          <div className={cx(styles.row, styles.latsolHead)}>
            <span className={styles.latsolIcon}>
              <Icon name="cards" size={22} />
            </span>
            <div className={styles.grow}>
              <h2 id="hub-latsol-title" className={styles.cardTitle}>
                {t.latsol.hubTitle}
              </h2>
              <p className={styles.meta}>{t.latsol.subtitle}</p>
            </div>
            <span className={styles.openTag}>{t.latsol.openTag}</span>
          </div>
          {latsolLevels.length > 1 && (
            <Segmented<LatsolLevel | UpcomingLevel>
              label={t.exam.jlptLevelLabel}
              value={activeLatsolLevel}
              options={latsolLevels.map((level) => ({
                value: level,
                label: level,
                ...(isUpcomingLevel(level) && { previewDescription: t.city.soon }),
              }))}
              onChange={setLatsolLevel}
            />
          )}
          {latsolUpcoming ? (
            <FeedSoonCard as="div" size="sm" nested title={t.latsol.soon(activeLatsolLevel)} />
          ) : (
            <DrillGrid>
              {LATSOL_TYPES.map((type) => (
                <DrillTile
                  key={type}
                  icon={LATSOL_ICONS[type]}
                  title={t.latsol.types[type]}
                  onClick={() =>
                    go(`/ujian/latsol/${activeLatsolLevel.toLowerCase()}/${type}`, {
                      state: { from: '/ulangan' },
                    })
                  }
                />
              ))}
            </DrillGrid>
          )}
          {preview && !latsolUpcoming && activeLatsolLevel !== 'N5' && (
            <PreviewNote text={t.exam.previewNote.latsol(activeLatsolLevel)} />
          )}
        </section>
      )}
      <section className={styles.card} aria-labelledby="jlpt-title">
        <div className={styles.row}>
          <span className={styles.jlptIcon} aria-hidden="true">
            <Icon name="trophy" size={22} />
          </span>
          <div className={styles.grow}>
            <h2 id="jlpt-title" className={styles.cardTitle}>
              {t.exam.jlptTitle}
            </h2>
            <p className={styles.meta}>{t.exam.jlptMeta}</p>
          </div>
        </div>
        {levelPills.length > 0 && (
          <div className={styles.levelPills}>
            {levelPills.map((entry) => (
              <span
                key={entry.level}
                className={entry.passed ? styles.levelPillOk : styles.levelPill}
              >
                {entry.passed && <Icon name="check" size={14} />}
                <b>{entry.level}</b>
                <span>
                  {entry.done}/{entry.total}
                </span>
              </span>
            ))}
          </div>
        )}
        <Button block onClick={() => navigate('/ujian/jlpt')}>
          {t.exam.jlptOpen}
        </Button>
      </section>
      <section className={styles.card} aria-labelledby="jft-title">
        <div className={styles.row}>
          <span className={styles.latsolIcon} aria-hidden="true">
            <Icon name="briefcase" size={22} />
          </span>
          <div className={styles.grow}>
            <h2 id="jft-title" className={styles.cardTitle}>
              {t.exam.jftTitle}
            </h2>
            <p className={styles.meta}>{t.exam.jftMeta}</p>
          </div>
        </div>
        <Button block onClick={() => navigate('/ujian/contoh-jft')}>
          {t.exam.sampleStart}
        </Button>
        <Button variant="secondary" block onClick={() => go('/ujian/simulasi-jft')}>
          {t.exam.jftSim.title}
        </Button>
        {preview && <PreviewNote text={t.exam.previewNote.jft} />}
      </section>
      <section className={styles.card} aria-labelledby="practice-title">
        <div className={styles.row}>
          <Icon name="review" size={26} className={styles.icon} />
          <div className={styles.grow}>
            <h2 id="practice-title" className={styles.cardTitle}>
              {t.exam.practiceTitle}
            </h2>
          </div>
        </div>
        {practiceLevels.length > 1 && activeLevel && (
          <Segmented
            label={t.city.levelPickerTitle}
            value={activeLevel}
            options={practiceLevels.map((label) => ({ value: label, label }))}
            onChange={setSelectedLevel}
          />
        )}
        {visiblePracticeCities.map(([city, entries], index) => (
          <details
            key={city}
            className={styles.cityGroup}
            open={index === visiblePracticeCities.length - 1}
          >
            <summary className={styles.citySummary}>
              <span>{t.exam.practiceCity(entries[0]!.target.cityName, entries.length)}</span>
              <Icon name="chevronRight" size={18} className={styles.summaryIcon} />
            </summary>
            <ul className={styles.practice}>
              {entries.map(({ stageId, target }) => (
                <li key={stageId}>
                  <button
                    type="button"
                    className={styles.practiceRow}
                    onClick={() => go(`/ujian/latihan/${stageId}`)}
                  >
                    <span>{target.title}</span>
                    <Icon name="chevronRight" size={18} />
                  </button>
                </li>
              ))}
            </ul>
          </details>
        ))}
        <p className={styles.meta}>
          {practiceOpen.length === 0
            ? t.exam.practiceNone
            : t.exam.practiceLocked(practice.length - practiceOpen.length)}
        </p>
      </section>
      {guestPrompt}
    </div>
  )
}
